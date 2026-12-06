import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';

type YouTubePlayer = { destroy(): void };
type YouTubeAPI = {
  Player: new (frame: HTMLIFrameElement, options: {
    events: { onStateChange: (event: { data: number }) => void; onError: () => void };
  }) => YouTubePlayer;
  PlayerState: { ENDED: number };
};
type YouTubeWindow = Window & { YT?: YouTubeAPI; onYouTubeIframeAPIReady?: () => void };

let apiLoading: Promise<YouTubeAPI> | undefined;

function loadYouTubeApi(): Promise<YouTubeAPI> {
  const browser = window as YouTubeWindow;
  if (browser.YT?.Player) return Promise.resolve(browser.YT);
  if (!apiLoading) {
    apiLoading = new Promise<YouTubeAPI>((resolve, reject) => {
      const script = document.createElement('script');
      const previousCallback = browser.onYouTubeIframeAPIReady;
      function cleanup() {
        window.clearTimeout(timeout);
        browser.onYouTubeIframeAPIReady = previousCallback;
      }
      const timeout = window.setTimeout(failed, 12000);
      function failed() {
        cleanup();
        script.remove();
        reject(new Error('YouTube player is unavailable.'));
      }
      browser.onYouTubeIframeAPIReady = () => {
        cleanup();
        if (browser.YT?.Player) resolve(browser.YT);
        else reject(new Error('YouTube player is unavailable.'));
        previousCallback?.();
      };
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = failed;
      document.head.append(script);
    }).catch((error) => {
      apiLoading = undefined;
      throw error;
    });
  }
  return apiLoading;
}

export function LessonVideo({ video, onEnd }: { video: { id: string; title: string }; onEnd: () => void }) {
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; }, [onEnd]);

  useEffect(() => {
    const element = host.current;
    if (!playing || !element) return;
    let stopped = false;
    let player: YouTubePlayer | undefined;
    const frame = document.createElement('iframe');
    const params = new URLSearchParams({ enablejsapi: '1', playsinline: '1', origin: window.location.origin });
    frame.src = 'https://www.youtube-nocookie.com/embed/' + video.id + '?' + params;
    frame.title = video.title;
    frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    element.append(frame);

    void loadYouTubeApi().then((api) => {
      if (stopped) return;
      player = new api.Player(frame, {
        events: {
          onStateChange: ({ data }) => {
            if (!stopped && data === api.PlayerState.ENDED) end.current();
          },
          onError: () => { if (!stopped) setUnavailable(true); },
        },
      });
    }).catch(() => { if (!stopped) setUnavailable(true); });
    return () => {
      stopped = true;
      player?.destroy();
      frame.remove();
    };
  }, [playing, video.id, video.title]);

  return (
    <>
      <div className="oc-lesson-video" ref={host} hidden={!playing} />
      {unavailable && <p className="cc-muted text-sm" role="status">
        Automatic video tracking is unavailable. Watch on YouTube and mark the video watched when you finish.
      </p>}
      <div className="flex flex-wrap gap-2">
        {!playing && <button className="oc-secondary-button" type="button" onClick={() => setPlaying(true)}>
          <Play size={16} aria-hidden="true" /> Load video
        </button>}
        <a className="oc-secondary-button" href={'https://www.youtube.com/watch?v=' + video.id} target="_blank" rel="noopener noreferrer">
          Watch on YouTube <ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </>
  );
}
