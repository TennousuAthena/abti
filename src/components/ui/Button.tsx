import type { JSX } from 'solid-js';
import { cn } from '../../utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button(props: ButtonProps) {
  const variant = () => props.variant ?? 'primary';
  return (
    <button
      {...props}
      class={cn('btn', `btn-${variant()}`, props.class)}
      type={props.type ?? 'button'}
    >
      {props.children}
    </button>
  );
}
