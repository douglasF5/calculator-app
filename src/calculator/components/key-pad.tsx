import { dispatchActionForKeyDescriptor, inputMethods } from '../../calculator/events';
import { usePodBiding } from '../../lib/pod/hooks';
import { ButtonGlyph, KeyButton } from '../../calculator/components/key-button';
import { getKeyButtonClass, keysDescriptors } from '../models/key-pad';
import { keyPressedPod } from '../state';
import './styles.css';

export function KeyPad() {
  usePodBiding(keyPressedPod);

  return <div className="key-pad">
    {keysDescriptors.map((keyDescriptor) => {
      return (
        <KeyButton
          key={keyDescriptor.name}
          className={getKeyButtonClass({ keyDescriptor, isPressed: keyPressedPod.value === keyDescriptor.name })}
          onClick={() => dispatchActionForKeyDescriptor(keyDescriptor, inputMethods.click)}
        >
          <ButtonGlyph keyDescriptor={keyDescriptor} />
        </KeyButton>
      );
    })}
  </div>;
}