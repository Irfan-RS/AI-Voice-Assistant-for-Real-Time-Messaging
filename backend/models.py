from sqlalchemy import Column, String, Boolean, Integer, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class ChatParticipant(Base):
    __tablename__ = "chat_participants"
    chat_id = Column(String, ForeignKey("chats.id", ondelete="CASCADE"), primary_key=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    avatar = Column(String, nullable=True)
    status = Column(String, default="offline")
    last_seen = Column(String, default="now")
    about = Column(String, default="Hey there! I am using Smart Chat.")

    # Relationships
    chats = relationship("Chat", secondary="chat_participants", back_populates="participants")

class Chat(Base):
    __tablename__ = "chats"
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=True)
    is_group = Column(Boolean, default=False)
    avatar = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    participants = relationship("User", secondary="chat_participants", back_populates="chats")
    messages = relationship("Message", back_populates="chat", cascade="all, delete-orphan", order_by="Message.created_at")

class Message(Base):
    __tablename__ = "messages"
    id = Column(String, primary_key=True, index=True)
    chat_id = Column(String, ForeignKey("chats.id", ondelete="CASCADE"), nullable=False)
    sender_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    text = Column(String, nullable=False)
    timestamp = Column(String, nullable=False)
    is_image = Column(Boolean, default=False)
    image_url = Column(String, nullable=True)
    is_calendar_event = Column(Boolean, default=False)
    event_details = Column(JSON, nullable=True)
    ephemeral_ttl = Column(Integer, nullable=True) # TTL in seconds, None if permanent
    viewed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    chat = relationship("Chat", back_populates="messages")
    sender = relationship("User")

class Meeting(Base):
    __tablename__ = "meetings"
    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    date = Column(String, nullable=False)
    time = Column(String, nullable=False)
    duration = Column(String, nullable=True)
    participants = Column(String, nullable=True)
    location = Column(String, nullable=True)
    description = Column(String, nullable=True)
    priority = Column(String, default="medium")
    meeting_link = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
