import { Show } from 'solid-js';
import { Music2, X } from 'lucide-solid';
import { useSound } from './SoundProvider';

export function SoundPrompt() {
  const sound = useSound();

  return (
    <Show when={!sound.soundEnabled() && !sound.soundPromptSeen()}>
      <div class="sound-prompt" role="status" aria-label="音效音乐提示">
        <button class="sound-prompt-close" type="button" aria-label="关闭音效提示" onClick={sound.dismissSoundPrompt}>
          <X size={14} />
        </button>
        <div class="sound-prompt-icon">
          <Music2 size={18} />
        </div>
        <div>
          <strong>开启音效音乐</strong>
          <p>获得更好的 ABTI 人格体验。</p>
        </div>
        <button class="sound-prompt-action" type="button" onClick={sound.enableSound}>
          立即开启
        </button>
      </div>
    </Show>
  );
}
