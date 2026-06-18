from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    user_id: Optional[str] = None

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email_or_username: str
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    avatar: Optional[str] = None
    about: Optional[str] = None
    status: Optional[str] = None

class UserOut(BaseModel):
    id: str
    email: EmailStr
    username: str
    avatar: Optional[str] = None
    status: str
    last_seen: str
    about: str

    class Config:
        from_attributes = True

# Chat Schemas
class ChatBase(BaseModel):
    id: str
    name: Optional[str] = None
    is_group: bool = False
    avatar: Optional[str] = None

class ChatCreate(BaseModel):
    id: str
    name: Optional[str] = None
    is_group: bool = False
    avatar: Optional[str] = None
    participant_ids: List[str]

class ChatOut(BaseModel):
    id: str
    name: Optional[str] = None
    is_group: bool
    avatar: Optional[str] = None
    participants: List[UserOut]
    created_at: datetime

    class Config:
        from_attributes = True

# Message Schemas
class MessageBase(BaseModel):
    id: str
    chat_id: str
    sender_id: str
    text: str
    timestamp: str
    is_image: bool = False
    image_url: Optional[str] = None
    is_calendar_event: bool = False
    event_details: Optional[dict] = None
    ephemeral_ttl: Optional[int] = None

class MessageCreate(BaseModel):
    id: str
    chatId: str
    senderId: str
    text: str
    timestamp: str
    isImage: bool = False
    imageUrl: Optional[str] = None
    isCalendarEvent: bool = False
    eventDetails: Optional[dict] = None
    ephemeralTTL: Optional[int] = None

class MessageOut(BaseModel):
    id: str
    chatId: str
    senderId: str
    text: str
    timestamp: str
    isImage: bool
    imageUrl: Optional[str]
    isCalendarEvent: bool
    eventDetails: Optional[dict]
    ephemeralTTL: Optional[int]
    viewedAt: Optional[str]
    createdAt: datetime

    class Config:
        from_attributes = True

# Meeting Schemas
class MeetingBase(BaseModel):
    id: str
    title: str
    date: str
    time: str
    duration: Optional[str] = None
    participants: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None
    priority: str = "medium"
    meeting_link: Optional[str] = None

class MeetingCreate(BaseModel):
    id: str
    title: str
    date: str
    time: str
    duration: Optional[str] = None
    participants: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None
    priority: str = "medium"
    meetingLink: Optional[str] = None

class MeetingOut(BaseModel):
    id: str
    title: str
    date: str
    time: str
    duration: Optional[str]
    participants: Optional[str]
    location: Optional[str]
    description: Optional[str]
    priority: str
    meetingLink: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

# Voice Command Schemas
class VoiceCommandRequest(BaseModel):
    command: str
    active_chat_id: Optional[str] = None

class VoiceCommandResponse(BaseModel):
    response: str
    action: Optional[str] = None
    payload: Optional[dict] = None
