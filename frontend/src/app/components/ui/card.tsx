import React from "react"
import { cn } from "../../lib/utils"

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Card = ({ className, ...props }: CardProps) => {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-white dark:bg-gray-100 p-4 shadow-sm",
        className
      )}
      {...props}
    />
  )
}

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export const CardContent = ({ children, className = "" }: CardContentProps) => {  return (
    <div className={`p-4 ${className}`}>
      {children}
    </div>
  );
}
