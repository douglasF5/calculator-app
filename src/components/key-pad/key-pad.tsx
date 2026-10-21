import { dispatchActionForKeyDescriptor } from '../../actions/actions';
import { usePodValue } from '../../lib/pod/hooks';
import { inputMethods } from '../../model/model';
import { ButtonGlyph, KeyButton } from './key-button';
import { getKeyButtonClass, keysDescriptors } from './model';
import { keyPressedPod } from './state';
import './styles.css';

export function KeyPad() {
  const pressedKey = usePodValue(keyPressedPod);

  return <div className="key-pad">
    {keysDescriptors.map((keyDescriptor) => {
      return (
        <KeyButton
          key={keyDescriptor.name}
          className={getKeyButtonClass({ keyDescriptor, isPressed: pressedKey === keyDescriptor.name })}
          onClick={() => dispatchActionForKeyDescriptor(keyDescriptor, inputMethods.click)}
        >
          <ButtonGlyph keyDescriptor={keyDescriptor} />
        </KeyButton>
      );
    })}
  </div>;
}