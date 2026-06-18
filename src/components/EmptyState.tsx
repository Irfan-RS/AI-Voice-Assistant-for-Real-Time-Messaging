
import React from "react";
import { cn } from "@/lib/utils";
import { MessageSquare } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  className?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center space-y-4 p-8 text-center",
        className
      )}
    >
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary">
        {icon || <MessageSquare size={32} />}
      </div>
      <h3 className="text-xl font-medium">{title}</h3>
      <p className="max-w-sm text-muted-foreground">{description}</p>
    </div>
  );
};

export default EmptyState;
