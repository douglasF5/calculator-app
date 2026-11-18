import { ArrowUpRightIcon, GithubLogoIcon, GlobeHemisphereWestIcon, GlobeIcon, LinkedinLogoIcon } from '@phosphor-icons/react';
import { DropdownMenu } from '../components/dropdown-menu/dropdown-menu';
import { Menu as BUiMenu } from '@base-ui/react';
import './styles.css';

export function AppNameMenu() {
  return (
    // <button className='header-item app-name'>Calculator</button>
    <DropdownMenu
      trigger={<BUiMenu.Trigger render={<button className='header-item app-name'>Calculator</button>} />}
      align='start'
    >
      <BUiMenu.Group>
        <BUiMenu.GroupLabel className='menu-group-label'>Social</BUiMenu.GroupLabel>
        <BUiMenu.LinkItem className='menu-item link' href='https://github.com/douglasF5' target="_blank">
          <GithubLogoIcon weight='bold' />
          GitHub
          <span className='trailing-icon-wrapper'>
            <ArrowUpRightIcon weight='bold' />
          </span>
        </BUiMenu.LinkItem>
        <BUiMenu.LinkItem className='menu-item link' href='https://www.linkedin.com/in/douglasfs/' target="_blank">
          <LinkedinLogoIcon weight='bold' />
          LinkedIn
          <span className='trailing-icon-wrapper'>
            <ArrowUpRightIcon weight='bold' />
          </span>
        </BUiMenu.LinkItem>
        <BUiMenu.LinkItem className='menu-item link' target="_blank" href='https://www.douglasf.com/'>
          <GlobeIcon weight='bold' />
          Website
          <span className='trailing-icon-wrapper'>
            <ArrowUpRightIcon weight='bold' />
          </span>
        </BUiMenu.LinkItem>
      </BUiMenu.Group>
      <div className='menu-separator-container'>
        <BUiMenu.Separator className='menu-separator' />
      </div>
      <p className='menu-text'>Exercise by Doug Ferreira – <GlobeHemisphereWestIcon className='earth-icon' size={16} /> Earth, 2026</p>
    </DropdownMenu>
  );
}