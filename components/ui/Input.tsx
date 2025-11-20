import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input: React.FC<InputProps> = ({ ...props }) => {
  return <input {...props} />;
};
// Add some base styling so this Input UI matches typical design system inputs
export const StyledInput = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={
          [
            "block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm",
            "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            "disabled:cursor-not-allowed disabled:opacity-50",
            className
          ]
            .filter(Boolean)
            .join(" ")
        }
        {...props}
      />
    );
  }
);
StyledInput.displayName = "StyledInput";
