import os
import uuid
import asyncio
from datetime import datetime
from fastapi import FastAPI, Depends, HTTPException, status, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional

from database import engine, get_db, SessionLocal
import models, schemas, auth
from ai_agent import AIAgent

app = FastAPI(title="Smart Chat Backend", version="1.0.0")

# CORS middleware config to allow React client (running on port 8080)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- WebSocket Connection Manager ---
class ConnectionManager:
    def __init__(self):
        # Maps user_id -> Active WebSocket connection
        self.active_connections = {}

    async def connect(self, user_id: str, websocket: WebSocket):
        await websocket.accept()
        self.active_connections[user_id] = websocket

    def disconnect(self, user_id: str):
        if user_id in self.active_connections:
            del self.active_connections[user_id]

    async def send_personal_message(self, message: dict, user_id: str):
        if user_id in self.active_connections:
            try:
                await self.active_connections[user_id].send_json(message)
            except Exception:
                self.disconnect(user_id)

    async def broadcast(self, message: dict):
        # Broadcast to all connected clients
        to_remove = []
        for user_id, connection in self.active_connections.items():
            try:
                await connection.send_json(message)
            except Exception:
                to_remove.append(user_id)
        for uid in to_remove:
            self.disconnect(uid)

manager = ConnectionManager()

# --- Ephemeral Message Cleanup Worker ---
async def cleanup_ephemeral_messages():
    while True:
        await asyncio.sleep(2)
        db = SessionLocal()
        try:
            now = datetime.utcnow()
            messages = db.query(models.Message).filter(
                models.Message.ephemeral_ttl != None,
                models.Message.viewed_at != None
            ).all()
            
            expired_ids = []
            for m in messages:
                elapsed = (now - m.viewed_at).total_seconds()
                if elapsed >= m.ephemeral_ttl:
                    expired_ids.append(m.id)
                    
            if expired_ids:
                db.query(models.Message).filter(models.Message.id.in_(expired_ids)).delete(synchronize_session=False)
                db.commit()
                # Broadcast deletion to all active users
                for eid in expired_ids:
                    await manager.broadcast({"type": "MESSAGE_EXPIRED", "messageId": eid})
                print(f"[CLEANUP] Cleaned up {len(expired_ids)} expired ephemeral messages.")
        except Exception as e:
            print(f"Error in cleanup worker: {e}")
        finally:
            db.close()

# --- Seeding default users ---
def seed_database():
    pass

@app.on_event("startup")
async def startup_event():
    models.Base.metadata.create_all(bind=engine)
    seed_database()
    asyncio.create_task(cleanup_ephemeral_messages())

# --- REST Routes ---

# REST: User Registration
@app.post("/api/auth/register", response_model=schemas.UserOut)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # Check if email or username already exists
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email is already registered")
    if db.query(models.User).filter(models.User.username == user.username).first():
        raise HTTPException(status_code=400, detail="Username is already taken")
    
    db_user = models.User(
        id=str(uuid.uuid4()),
        email=user.email,
        username=user.username,
        password_hash=auth.get_password_hash(user.password),
        avatar=f"https://api.dicebear.com/7.x/adventurer/svg?seed={user.username}"
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# REST: User Login
@app.post("/api/auth/login")
def login_user(login_data: schemas.UserLogin, db: Session = Depends(get_db)):
    # Try finding user by username or email
    db_user = db.query(models.User).filter(
        (models.User.email == login_data.email_or_username) |
        (models.User.username == login_data.email_or_username)
    ).first()
    
    if not db_user or not auth.verify_password(login_data.password, db_user.password_hash):
        raise HTTPException(status_code=400, detail="Incorrect email/username or password")
        
    access_token = auth.create_access_token(data={"sub": db_user.id})
    return {
        "token": access_token,
        "user": {
            "id": db_user.id,
            "email": db_user.email,
            "username": db_user.username,
            "avatar": db_user.avatar,
            "about": db_user.about,
            "status": db_user.status
        }
    }

# REST: Search Users Online (Instagram-style)
@app.get("/api/users/search", response_model=List[schemas.UserOut])
def search_users(query: str, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    if not query.strip():
        return []
    # Search users matching username or email, excluding ourselves
    users = db.query(models.User).filter(
        ((models.User.username.ilike(f"%{query}%")) | (models.User.email.ilike(f"%{query}%"))) &
        (models.User.id != current_user.id)
    ).limit(10).all()
    return users

# REST: Fetch Current User details
@app.get("/api/auth/me", response_model=schemas.UserOut)
def get_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

# REST: Get Active Chats
@app.get("/api/chats")
def get_chats(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Fetch chats the current user is participating in
    chats = db.query(models.Chat).join(models.Chat.participants).filter(
        models.User.id == current_user.id
    ).all()
    
    result = []
    for chat in chats:
        # Determine chat display name and avatar for direct chats (1-to-1)
        chat_name = chat.name
        chat_avatar = chat.avatar
        
        if not chat.is_group:
            # Find the other participant
            other = next((p for p in chat.participants if p.id != current_user.id), None)
            if other:
                chat_name = other.username
                chat_avatar = other.avatar
                
        # Fetch last message
        last_msg = db.query(models.Message).filter(
            models.Message.chat_id == chat.id
        ).order_by(models.Message.created_at.desc()).first()
        
        last_msg_data = None
        if last_msg:
            last_msg_data = {
                "id": last_msg.id,
                "chatId": last_msg.chat_id,
                "senderId": last_msg.sender_id,
                "text": last_msg.text,
                "timestamp": last_msg.timestamp,
                "isImage": last_msg.is_image,
                "imageUrl": last_msg.image_url,
                "isCalendarEvent": last_msg.is_calendar_event,
                "eventDetails": last_msg.event_details,
                "ephemeralTTL": last_msg.ephemeral_ttl
            }

        # Calculate unread count (messages sent by others and not viewed)
        unread_count = db.query(models.Message).filter(
            models.Message.chat_id == chat.id,
            models.Message.sender_id != current_user.id,
            models.Message.viewed_at == None
        ).count()

        result.append({
            "id": chat.id,
            "name": chat_name or "Direct Message",
            "avatar": chat_avatar or "https://api.dicebear.com/7.x/identicon/svg",
            "isGroup": chat.is_group,
            "unreadCount": unread_count,
            "lastMessage": last_msg_data,
            "participants": [
                {
                    "id": p.id,
                    "username": p.username,
                    "email": p.email,
                    "avatar": p.avatar,
                    "status": p.status,
                    "last_seen": p.last_seen,
                    "about": p.about
                } for p in chat.participants
            ]
        })
    return result

# REST: Create a New Chat (Direct or Group)
@app.post("/api/chats")
async def create_chat(chat_data: schemas.ChatCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Check if direct chat already exists with the same participant
    if not chat_data.is_group and len(chat_data.participant_ids) == 1:
        other_id = chat_data.participant_ids[0]
        # Query 1-to-1 chats containing both
        existing_chats = db.query(models.Chat).filter(models.Chat.is_group == False).all()
        for ec in existing_chats:
            p_ids = [p.id for p in ec.participants]
            if current_user.id in p_ids and other_id in p_ids:
                # Return existing chat metadata
                other_user = db.query(models.User).filter(models.User.id == other_id).first()
                return {
                    "id": ec.id,
                    "name": other_user.username if other_user else "Direct Message",
                    "avatar": other_user.avatar if other_user else "",
                    "isGroup": False,
                    "participants": [schemas.UserOut.from_orm(p) for p in ec.participants]
                }
                
    # Create new Chat
    db_chat = models.Chat(
        id=chat_data.id,
        name=chat_data.name,
        is_group=chat_data.is_group,
        avatar=chat_data.avatar
    )
    db.add(db_chat)
    
    # Add participants
    all_p_ids = set(chat_data.participant_ids + [current_user.id])
    for pid in all_p_ids:
        participant = db.query(models.User).filter(models.User.id == pid).first()
        if participant:
            db_chat.participants.append(participant)
            
    db.commit()
    db.refresh(db_chat)
    
    # Broadcast Chat creation event to all participants
    chat_out_info = {
        "id": db_chat.id,
        "name": db_chat.name or "Chat",
        "avatar": db_chat.avatar or "",
        "isGroup": db_chat.is_group,
        "participants": [
            {
                "id": p.id,
                "username": p.username,
                "email": p.email,
                "avatar": p.avatar,
                "status": p.status,
                "last_seen": p.last_seen,
                "about": p.about
            } for p in db_chat.participants
        ]
    }
    
    await manager.broadcast({"type": "CHAT_CREATED", "chat": chat_out_info})
    return chat_out_info

# REST: Fetch Messages for Chat (and automatically mark incoming as viewed)
@app.get("/api/messages/{chatId}", response_model=List[schemas.MessageOut])
async def get_messages(chatId: str, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Mark incoming messages as read
    unreads = db.query(models.Message).filter(
        models.Message.chat_id == chatId,
        models.Message.sender_id != current_user.id,
        models.Message.viewed_at == None
    ).all()
    
    if unreads:
        viewed_time = datetime.utcnow()
        for m in unreads:
            m.viewed_at = viewed_time
        db.commit()
        # Broadcast viewed update
        for m in unreads:
            await manager.broadcast({
                "type": "MESSAGE_VIEWED", 
                "messageId": m.id, 
                "viewedAt": viewed_time.isoformat()
            })
            
    # Retrieve messages
    messages = db.query(models.Message).filter(
        models.Message.chat_id == chatId
    ).order_by(models.Message.created_at.asc()).all()
    
    return [
        schemas.MessageOut(
            id=m.id,
            chatId=m.chat_id,
            senderId=m.sender_id,
            text=m.text,
            timestamp=m.timestamp,
            isImage=m.is_image,
            imageUrl=m.image_url,
            isCalendarEvent=m.is_calendar_event,
            eventDetails=m.event_details,
            ephemeralTTL=m.ephemeral_ttl,
            viewedAt=m.viewed_at.isoformat() if m.viewed_at else None,
            createdAt=m.created_at
        ) for m in messages
    ]

# REST: Send Message
@app.post("/api/messages", response_model=schemas.MessageOut)
async def send_message(msg: schemas.MessageCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    if msg.isImage:
        # DO NOT save the message containing an image to SQLite database!
        # Just broadcast it to active clients so it's delivered in real-time, then return it!
        msg_out = schemas.MessageOut(
            id=msg.id,
            chatId=msg.chatId,
            senderId=msg.senderId,
            text=msg.text,
            timestamp=msg.timestamp,
            isImage=msg.isImage,
            imageUrl=msg.imageUrl,
            isCalendarEvent=msg.isCalendarEvent,
            eventDetails=msg.eventDetails,
            ephemeralTTL=msg.ephemeralTTL,
            viewedAt=None,
            createdAt=datetime.utcnow()
        )
        
        # Broadcast message dispatch
        await manager.broadcast({
            "type": "MESSAGE_SENT",
            "message": {
                "id": msg_out.id,
                "chatId": msg_out.chatId,
                "senderId": msg_out.senderId,
                "text": msg_out.text,
                "timestamp": msg_out.timestamp,
                "isImage": msg_out.isImage,
                "imageUrl": msg_out.imageUrl,
                "isCalendarEvent": msg_out.isCalendarEvent,
                "eventDetails": msg_out.eventDetails,
                "ephemeralTTL": msg_out.ephemeralTTL,
                "viewedAt": msg_out.viewedAt,
                "createdAt": msg_out.createdAt.isoformat()
            }
        })
        return msg_out

    # Save standard messages to database
    db_msg = models.Message(
        id=msg.id,
        chat_id=msg.chatId,
        sender_id=msg.senderId,
        text=msg.text,
        timestamp=msg.timestamp,
        is_image=msg.isImage,
        image_url=msg.imageUrl,
        is_calendar_event=msg.isCalendarEvent,
        event_details=msg.eventDetails,
        ephemeral_ttl=msg.ephemeralTTL
    )
    db.add(db_msg)
    db.commit()
    db.refresh(db_msg)
    
    msg_out = schemas.MessageOut(
        id=db_msg.id,
        chatId=db_msg.chat_id,
        senderId=db_msg.sender_id,
        text=db_msg.text,
        timestamp=db_msg.timestamp,
        isImage=db_msg.is_image,
        imageUrl=db_msg.image_url,
        isCalendarEvent=db_msg.is_calendar_event,
        eventDetails=db_msg.event_details,
        ephemeralTTL=db_msg.ephemeral_ttl,
        viewedAt=db_msg.viewed_at.isoformat() if db_msg.viewed_at else None,
        createdAt=db_msg.created_at
    )
    
    # Broadcast message dispatch
    await manager.broadcast({
        "type": "MESSAGE_SENT",
        "message": {
            "id": msg_out.id,
            "chatId": msg_out.chatId,
            "senderId": msg_out.senderId,
            "text": msg_out.text,
            "timestamp": msg_out.timestamp,
            "isImage": msg_out.isImage,
            "imageUrl": msg_out.imageUrl,
            "isCalendarEvent": msg_out.isCalendarEvent,
            "eventDetails": msg_out.eventDetails,
            "ephemeralTTL": msg_out.ephemeralTTL,
            "viewedAt": msg_out.viewedAt,
            "createdAt": msg_out.createdAt.isoformat()
        }
    })
    
    return msg_out

# REST: Mark Message as Viewed
@app.post("/api/messages/{messageId}/view")
async def mark_viewed(messageId: str, db: Session = Depends(get_db)):
    msg = db.query(models.Message).filter(models.Message.id == messageId).first()
    if msg and not msg.viewed_at:
        viewed_time = datetime.utcnow()
        msg.viewed_at = viewed_time
        db.commit()
        # Broadcast viewed notification
        await manager.broadcast({
            "type": "MESSAGE_VIEWED",
            "messageId": messageId,
            "viewedAt": viewed_time.isoformat()
        })
    return {"success": True}

# REST: Delete Message
@app.delete("/api/messages/{messageId}")
async def delete_message(messageId: str, db: Session = Depends(get_db)):
    msg = db.query(models.Message).filter(models.Message.id == messageId).first()
    if msg:
        db.delete(msg)
        db.commit()
        # Broadcast deletion
        await manager.broadcast({"type": "MESSAGE_DELETED", "messageId": messageId})
    return {"success": True}

# REST: Get Meetings
@app.get("/api/meetings", response_model=List[schemas.MeetingOut])
def get_meetings(db: Session = Depends(get_db)):
    meetings = db.query(models.Meeting).order_by(models.Meeting.created_at.desc()).all()
    return [
        schemas.MeetingOut(
            id=m.id,
            title=m.title,
            date=m.date,
            time=m.time,
            duration=m.duration,
            participants=m.participants,
            location=m.location,
            description=m.description,
            priority=m.priority,
            meetingLink=m.meeting_link,
            created_at=m.created_at
        ) for m in meetings
    ]

# REST: Create Meeting
@app.post("/api/meetings", response_model=schemas.MeetingOut)
def create_meeting(meeting: schemas.MeetingCreate, db: Session = Depends(get_db)):
    db_meeting = models.Meeting(
        id=meeting.id,
        title=meeting.title,
        date=meeting.date,
        time=meeting.time,
        duration=meeting.duration,
        participants=meeting.participants,
        location=meeting.location,
        description=meeting.description,
        priority=meeting.priority,
        meeting_link=meeting.meetingLink
    )
    db.add(db_meeting)
    db.commit()
    db.refresh(db_meeting)
    return schemas.MeetingOut(
        id=db_meeting.id,
        title=db_meeting.title,
        date=db_meeting.date,
        time=db_meeting.time,
        duration=db_meeting.duration,
        participants=db_meeting.participants,
        location=db_meeting.location,
        description=db_meeting.description,
        priority=db_meeting.priority,
        meetingLink=db_meeting.meeting_link,
        created_at=db_meeting.created_at
    )

# REST: AI Voice Assistant Intent Classification
@app.post("/api/voice/command", response_model=schemas.VoiceCommandResponse)
def voice_assistant_command(req: schemas.VoiceCommandRequest, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    result = AIAgent.execute_voice_command(
        command=req.command,
        user_id=current_user.id,
        active_chat_id=req.active_chat_id,
        db=db
    )
    return schemas.VoiceCommandResponse(
        response=result["response"],
        action=result.get("action"),
        payload=result.get("payload")
    )


# --- WebSocket Route ---

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, token: Optional[str] = None):
    # Retrieve token from query params if not explicitly sent
    if not token:
        # Try checking query params
        token = websocket.query_params.get("token")
        
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    # Verify user
    try:
        payload = auth.jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
        user_id = payload.get("sub")
    except Exception:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    db = SessionLocal()
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        db.close()
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    # Connect WebSocket
    await manager.connect(user_id, websocket)
    
    # Mark user as online in DB and broadcast presence
    user.status = "online"
    db.commit()
    asyncio.create_task(manager.broadcast({
        "type": "PRESENCE_CHANGED",
        "userId": user_id,
        "status": "online"
    }))
    db.close()

    try:
        while True:
            # Keep connection alive; discard incoming ws client text messages
            # (Clients use REST POST requests for structured reliability)
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(user_id)
        # Mark user as offline and update last seen
        db = SessionLocal()
        user = db.query(models.User).filter(models.User.id == user_id).first()
        if user:
            user.status = "offline"
            now_str = datetime.now().strftime("%I:%M %p")
            user.last_seen = f"today at {now_str}"
            db.commit()
            asyncio.create_task(manager.broadcast({
                "type": "PRESENCE_CHANGED",
                "userId": user_id,
                "status": "offline",
                "lastSeen": user.last_seen
            }))
        db.close()
        print(f"[WS] WebSocket disconnected for user: {user_id}")
