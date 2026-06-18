
import React, { useState } from 'react';
import { Calendar, Clock, Users, MapPin, X, Save, Link, Copy, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

interface MeetingSchedulerProps {
  onClose: () => void;
  onSchedule?: (meeting: MeetingData) => void;
}

interface MeetingData {
  title: string;
  date: string;
  time: string;
  duration: string;
  participants: string;
  location: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  meetingLink?: string;
}

const MeetingScheduler: React.FC<MeetingSchedulerProps> = ({ onClose, onSchedule }) => {
  const [meeting, setMeeting] = useState<MeetingData>({
    title: '',
    date: '',
    time: '',
    duration: '30',
    participants: '',
    location: '',
    description: '',
    priority: 'medium'
  });

  const [generatedLink, setGeneratedLink] = useState<string>('');
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);

  const handleInputChange = (field: keyof MeetingData, value: string) => {
    setMeeting(prev => ({ ...prev, [field]: value }));
  };

  const generateOptiMeetLink = () => {
    setIsGeneratingLink(true);
    
    setTimeout(() => {
      const randomStr = Math.random().toString(36).substring(2, 11).toUpperCase();
      const cleanTitle = (meeting.title || "Meeting").replace(/[^a-zA-Z0-9]/g, "");
      const roomId = `SchrodingersChat-${cleanTitle}-${randomStr}`;
      const link = `https://meet.jit.si/${roomId}`;
      setGeneratedLink(link);
      setMeeting(prev => ({ ...prev, meetingLink: link }));
      setIsGeneratingLink(false);
      toast.success('OptiMeet active video call room generated!');
    }, 1200);
  };

  const copyLinkToClipboard = () => {
    if (generatedLink) {
      navigator.clipboard.writeText(generatedLink);
      toast.success('Meeting link copied to clipboard!');
    }
  };

  const handleSchedule = () => {
    if (!meeting.title || !meeting.date || !meeting.time) {
      toast.error('Please fill in all required fields');
      return;
    }

    const meetingDateTime = new Date(`${meeting.date}T${meeting.time}`);
    if (meetingDateTime <= new Date()) {
      toast.error('Please select a future date and time');
      return;
    }

    toast.success(`Meeting "${meeting.title}" scheduled for ${meetingDateTime.toLocaleString()}`);
    onSchedule?.(meeting);
    onClose();
  };

  const priorityColors = {
    low: 'from-green-500 to-emerald-500',
    medium: 'from-yellow-500 to-orange-500',
    high: 'from-red-500 to-pink-500'
  };

  return (
    <div className="p-6 bg-background border-t">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 text-white`}>
            <Calendar className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-semibold">OptiMeet Scheduler</h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-80 overflow-y-auto">
        <div className="space-y-2">
          <Label htmlFor="title">Meeting Title *</Label>
          <Input
            id="title"
            placeholder="Team standup, Client review..."
            value={meeting.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="priority">Priority</Label>
          <Select value={meeting.priority} onValueChange={(value) => handleInputChange('priority', value as 'low' | 'medium' | 'high')}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">🟢 Low</SelectItem>
              <SelectItem value="medium">🟡 Medium</SelectItem>
              <SelectItem value="high">🔴 High</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="date">Date *</Label>
          <Input
            id="date"
            type="date"
            value={meeting.date}
            onChange={(e) => handleInputChange('date', e.target.value)}
            min={new Date().toISOString().split('T')[0]}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="time">Time *</Label>
          <Input
            id="time"
            type="time"
            value={meeting.time}
            onChange={(e) => handleInputChange('time', e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="duration">Duration (minutes)</Label>
          <Select value={meeting.duration} onValueChange={(value) => handleInputChange('duration', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="15">15 minutes</SelectItem>
              <SelectItem value="30">30 minutes</SelectItem>
              <SelectItem value="45">45 minutes</SelectItem>
              <SelectItem value="60">1 hour</SelectItem>
              <SelectItem value="90">1.5 hours</SelectItem>
              <SelectItem value="120">2 hours</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="participants">Participants</Label>
          <Input
            id="participants"
            placeholder="john@example.com, jane@example.com"
            value={meeting.participants}
            onChange={(e) => handleInputChange('participants', e.target.value)}
          />
        </div>

        {/* OptiMeet Link Generation */}
        <div className="space-y-2 md:col-span-2">
          <Label>OptiMeet Video Link</Label>
          <div className="flex gap-2">
            <Button
              onClick={generateOptiMeetLink}
              disabled={isGeneratingLink}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              {isGeneratingLink ? (
                <>
                  <Zap className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Link className="w-4 h-4 mr-2" />
                  Generate OptiMeet Link
                </>
              )}
            </Button>
            
            {generatedLink && (
              <Button variant="outline" onClick={copyLinkToClipboard}>
                <Copy className="w-4 h-4 mr-2" />
                Copy Link
              </Button>
            )}
          </div>
          
          {generatedLink && (
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm font-medium mb-1">Generated OptiMeet Link:</p>
              <code className="text-xs bg-background px-2 py-1 rounded break-all">
                {generatedLink}
              </code>
            </div>
          )}
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="location">Additional Location/Notes</Label>
          <Input
            id="location"
            placeholder="Conference room A, backup phone number..."
            value={meeting.location}
            onChange={(e) => handleInputChange('location', e.target.value)}
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="description">Meeting Agenda</Label>
          <Textarea
            id="description"
            placeholder="Meeting agenda, preparation notes..."
            value={meeting.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            rows={3}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 mt-4 pt-4 border-t">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSchedule} className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600">
          <Save className="w-4 h-4 mr-2" />
          Schedule Meeting
        </Button>
      </div>
    </div>
  );
};

export default MeetingScheduler;
