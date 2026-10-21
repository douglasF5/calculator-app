import { CalculatorIcon, SidebarIcon } from '@phosphor-icons/react';
import './styles.css';

export function MenuButton() {
  return <button className='toolbar-button'><CalculatorIcon weight='fill' /></button>;
}

export function SidebarButton() {
  return <button className='toolbar-button left-slot'><SidebarIcon /></button>;
}