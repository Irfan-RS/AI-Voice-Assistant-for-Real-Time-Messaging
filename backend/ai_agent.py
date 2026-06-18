import re
import os
from sqlalchemy.orm import Session
import models
from typing import Tuple, Dict, Any, Optional

# Optional Google Generative AI integration for advanced LLM features
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
gemini_available = False

if GEMINI_API_KEY:
    try:
        import google.generativeai as genai
        genai.configure(api_key=GEMINI_API_KEY)
        gemini_available = True
    except ImportError:
        pass

class AIAgent:
    @staticmethod
    def classify_intent(command: str) -> Tuple[str, Dict[str, Any]]:
        """
        Classifies the user spoken text into intent categories.
        Returns a tuple (intent_name, parameters)
        """
        cmd_clean = command.lower().strip()
        
        # 1. READ MESSAGES intent
        # "read last 5 messages from Priya" or "read 5 messages" or "read messages"
        read_match = re.search(
            r"(?:read\s+)?(?:last\s+)?(\d+|five|ten|three|one|two)\s+messages?(?:\s+from\s+([a-zA-Z0-9_\s\-\@\.]+))?",
            cmd_clean,
            re.IGNORECASE
        )
        if read_match or "read messages" in cmd_clean or "last messages" in cmd_clean:
            limit = 5
            contact_name = None
            if read_match:
                limit_str = read_match.group(1)
                # Word-to-number mapping
                num_map = {"one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10}
                if limit_str in num_map:
                    limit = num_map[limit_str]
                else:
                    try:
                        limit = int(limit_str)
                    except ValueError:
                        limit = 5
                contact_name = read_match.group(2)
            
            return "read_messages", {"limit": limit, "contact_name": contact_name}

        # 2. CHECK UNREAD / NEW MESSAGES intent
        if "new message" in cmd_clean or "unread message" in cmd_clean or "check unread" in cmd_clean:
            return "check_unread", {}

        # 3. SUMMARIZE CHAT intent
        # "summarize chat with Priya" or "summarize this chat" or "give me summary"
        sum_match = re.search(
            r"(?:summarize|summary|recap)(?:\s+chat)?(?:\s+with\s+([a-zA-Z0-9_\s\-\@\.]+))?",
            cmd_clean,
            re.IGNORECASE
        )
        if sum_match or "summarize" in cmd_clean or "recap" in cmd_clean:
            contact_name = sum_match.group(1) if sum_match else None
            return "summarize_chat", {"contact_name": contact_name}

        # 4. SEND MESSAGE intent
        # Supports: 
        # - "send message to Bob: please compile the report"
        # - "message Bob saying the project is complete"
        # - "text Bob saying I am running late"
        # - "tell Bob to finish the report"
        # - "ask Bob to send the files"
        send_match = re.search(
            r"(?:send\s+(?:a\s+)?message\s+to|message|text|tell|ask)\s+([a-zA-Z0-9_\s\-\@\.]+)(?:[:,\s]+|saying\s+|to\s+)(.*)",
            cmd_clean,
            re.IGNORECASE
        )
        if send_match:
            return "send_message", {
                "contact_name": send_match.group(1).strip(),
                "text": send_match.group(2).strip()
            }
        
        # Alternative pattern: "send [text] to [name]"
        send_alt_match = re.search(
            r"send\s+(.*)\s+to\s+([a-zA-Z0-9_\s\-\@\.]+)",
            cmd_clean,
            re.IGNORECASE
        )
        if send_alt_match:
            return "send_message", {
                "contact_name": send_alt_match.group(2).strip(),
                "text": send_alt_match.group(1).strip()
            }

        # 5. IMAGE GENERATION intent
        # "generate image of a quantum space station" or "create image of neon cat"
        img_match = re.search(
            r"(?:generate|create|make|draw)\s+(?:an\s+)?image\s+(?:of\s+)?(.*)",
            cmd_clean,
            re.IGNORECASE
        )
        if img_match or "generate image" in cmd_clean or "create image" in cmd_clean:
            prompt = img_match.group(1) if img_match else "futuristic AI concept design"
            return "generate_image", {"prompt": prompt}

        # 6. MEETING SCHEDULER intent
        if "schedule" in cmd_clean or "meeting" in cmd_clean or "scheduler" in cmd_clean:
            # Extract basic details if possible
            title = "Voice Call Session"
            date = "today"
            time = "3:00 PM"
            
            # Simple regex search for time/date
            time_match = re.search(r"at\s+(\d+(?::\d+)?\s*(?:am|pm))", cmd_clean)
            if time_match:
                time = time_match.group(1)
            
            date_match = re.search(r"(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)", cmd_clean)
            if date_match:
                date = date_match.group(1)
                
            return "schedule_meeting", {"title": title, "date": date, "time": time}

        # 7. TRANSLATION intent
        if "translate" in cmd_clean:
            # "translate hello to Spanish"
            trans_match = re.search(r"translate\s+(.*)\s+to\s+(\w+)", cmd_clean, re.IGNORECASE)
            if trans_match:
                return "translate", {"text": trans_match.group(1), "language": trans_match.group(2)}
            return "translate", {"text": command, "language": "Spanish"}

        return "unknown", {"command": command}

    @staticmethod
    def generate_chat_summary(messages: list, target_username: str) -> str:
        """
        Generates a summary of the provided messages.
        If Gemini is available, uses the model. Otherwise, uses a smart local heuristic parser.
        """
        if not messages:
            return f"You have no message history with {target_username}."

        # Compile message thread
        chat_transcript = []
        for m in messages:
            sender = "You" if m.sender_id == "user-1" else target_username
            text = "[Image Attachment]" if m.is_image else "[Calendar Invitation]" if m.is_calendar_event else m.text
            chat_transcript.append(f"{sender}: {text}")
        
        transcript_text = "\n".join(chat_transcript)

        # Try Gemini LLM Summarization
        if gemini_available:
            try:
                model = genai.GenerativeModel("gemini-1.5-flash")
                prompt = (
                    "You are a helpful chat assistant. Summarize the following chat transcript "
                    f"between 'You' and '{target_username}' in a short, highly conversational paragraph "
                    "suitable for reading aloud via Text-to-Speech (maximum 3 sentences). "
                    "Focus on the main highlights and what needs to be done next:\n\n"
                    f"{transcript_text}"
                )
                response = model.generate_content(prompt)
                if response.text:
                    return response.text.strip()
            except Exception as e:
                # Fallback to local heuristic if API fails
                pass

        # Smart Local Heuristic Parser (Fallback)
        # Parse last few messages to summarize
        recent = messages[-4:]
        recap_elements = []
        for m in recent:
            sender = "you" if m.sender_id == "user-1" else target_username
            text = "sent an image" if m.is_image else "invited you to a meeting" if m.is_calendar_event else f"said '{m.text}'"
            recap_elements.append(f"{sender} {text}")
            
        summary = f"Summarizing recent activity with {target_username}. "
        if len(recap_elements) > 1:
            summary += f"First, {recap_elements[0]}. Then, {recap_elements[-1]}."
        else:
            summary += f"The latest was: {recap_elements[0]}."
            
        summary += " That is all for now."
        return summary

    @classmethod
    def execute_voice_command(cls, command: str, user_id: str, active_chat_id: Optional[str], db: Session) -> Dict[str, Any]:
        """
        Executes a voice command against the DB and returns the response and payload action.
        """
        intent, params = cls.classify_intent(command)
        
        # Helper: resolve contact by name or email
        def get_chat_for_contact(name_str: str) -> Optional[models.Chat]:
            clean_name = name_str.lower().strip()
            # Search users with matching username or email
            target_user = db.query(models.User).filter(
                (models.User.username.ilike(f"%{clean_name}%")) | 
                (models.User.email.ilike(f"%{clean_name}%"))
            ).first()
            if not target_user:
                return None
            
            # Find a chat containing both current user and this user
            user_chats = db.query(models.Chat).join(models.Chat.participants).filter(
                models.User.id == user_id
            ).all()
            
            for chat in user_chats:
                if not chat.is_group and any(p.id == target_user.id for p in chat.participants):
                    return chat
            return None

        # Execute intents
        if intent == "read_messages":
            limit = params.get("limit", 5)
            contact_name = params.get("contact_name")
            
            target_chat = None
            if contact_name:
                target_chat = get_chat_for_contact(contact_name)
                if not target_chat:
                    return {
                        "response": f"I couldn't find an active chat with a contact named {contact_name}.",
                        "action": "error"
                    }
            elif active_chat_id:
                target_chat = db.query(models.Chat).filter(models.Chat.id == active_chat_id).first()
            
            if not target_chat:
                return {
                    "response": "No chat is currently open and no contact name was provided. Try saying: read last 5 messages from Priya.",
                    "action": "error"
                }

            # Fetch messages
            messages = db.query(models.Message).filter(
                models.Message.chat_id == target_chat.id
            ).order_by(models.Message.created_at.desc()).limit(limit).all()
            
            messages.reverse() # Restore chronological order

            if not messages:
                return {
                    "response": f"There are no messages in your conversation with {target_chat.name or 'this contact'}.",
                    "action": "read_complete",
                    "payload": {"chat_id": target_chat.id, "messages": []}
                }

            # Format readout text
            intro = f"Reading the last {len(messages)} messages with {target_chat.name or 'contact'}: "
            parts = []
            for m in messages:
                sender = "You" if m.sender_id == user_id else (target_chat.name or "They")
                content = "sent an image" if m.is_image else "sent a meeting invitation" if m.is_calendar_event else m.text
                parts.append(f"{sender} said: {content}.")
            
            return {
                "response": intro + " ".join(parts),
                "action": "read_complete",
                "payload": {"chat_id": target_chat.id}
            }

        elif intent == "check_unread":
            # Find chats with unread messages (we'll count messages where sender is not us and viewed_at is null)
            # Fetch all chats for user
            user_chats = db.query(models.Chat).join(models.Chat.participants).filter(
                models.User.id == user_id
            ).all()

            unread_counts = {}
            for chat in user_chats:
                count = db.query(models.Message).filter(
                    models.Message.chat_id == chat.id,
                    models.Message.sender_id != user_id,
                    models.Message.viewed_at == None
                ).count()
                if count > 0:
                    unread_counts[chat.name or "Unnamed Group"] = count

            if not unread_counts:
                return {
                    "response": "You have no new unread messages.",
                    "action": "check_unread_complete",
                    "payload": {"unread_count": 0}
                }
            
            report = f"You have new messages in {len(unread_counts)} chats: "
            parts = [f"{count} unread from {name}" for name, count in unread_counts.items()]
            return {
                "response": report + ", ".join(parts),
                "action": "check_unread_complete",
                "payload": {"unread": unread_counts}
            }

        elif intent == "summarize_chat":
            contact_name = params.get("contact_name")
            target_chat = None
            if contact_name:
                target_chat = get_chat_for_contact(contact_name)
                if not target_chat:
                    return {
                        "response": f"I couldn't find a chat history with {contact_name} to summarize.",
                        "action": "error"
                    }
            elif active_chat_id:
                target_chat = db.query(models.Chat).filter(models.Chat.id == active_chat_id).first()

            if not target_chat:
                return {
                    "response": "No chat is open, and no contact name was specified. Try saying: summarize chat with Priya.",
                    "action": "error"
                }

            # Fetch last 20 messages to summarize
            messages = db.query(models.Message).filter(
                models.Message.chat_id == target_chat.id
            ).order_by(models.Message.created_at.desc()).limit(20).all()
            messages.reverse()

            summary = cls.generate_chat_summary(messages, target_chat.name or "Contact")
            return {
                "response": summary,
                "action": "summarize_complete",
                "payload": {"chat_id": target_chat.id}
            }

        elif intent == "send_message":
            contact_name = params.get("contact_name")
            text = params.get("text")
            
            target_chat = None
            if contact_name:
                target_chat = get_chat_for_contact(contact_name)
            elif active_chat_id:
                target_chat = db.query(models.Chat).filter(models.Chat.id == active_chat_id).first()
                
            if not target_chat:
                return {
                    "response": f"I couldn't find a contact named {contact_name or 'the active chat'} to send this message to.",
                    "action": "error"
                }
            
            if not text:
                return {
                    "response": f"I recognized you want to message {target_chat.name}, but couldn't catch the content. Say: send message to {target_chat.name}: hello.",
                    "action": "error"
                }

            # Return command to UI to send message (this ensures standard encrypt/WS pipelines are used!)
            return {
                "response": f"Sending message: '{text}' to {target_chat.name}.",
                "action": "send_message",
                "payload": {
                    "chat_id": target_chat.id,
                    "text": text
                }
            }

        elif intent == "generate_image":
            prompt = params.get("prompt")
            return {
                "response": f"Opening AI image generator for prompt: '{prompt}'.",
                "action": "generate_image",
                "payload": {"prompt": prompt}
            }

        elif intent == "schedule_meeting":
            return {
                "response": f"Opening OptiMeet scheduler to coordinate: '{params.get('title')}' on {params.get('date')} at {params.get('time')}.",
                "action": "schedule_meeting",
                "payload": params
            }

        elif intent == "translate":
            return {
                "response": "Opening smart translator panel.",
                "action": "translate",
                "payload": params
            }

        # Fallback response
        return {
            "response": f"I heard: '{command}'. I can read messages, check unreads, send messages, summarize chats, or schedule meetings. What would you like to do?",
            "action": "unknown"
        }
