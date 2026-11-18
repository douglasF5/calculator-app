type ToolbarButtonProps = {
  label: string;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
};

export function ToolbarButton({ onClick, children, className, label }: ToolbarButtonProps) {
  return <button aria-label={label} onClick={onClick} className={`toolbar-button ${className}`}>{children}</button>;
}