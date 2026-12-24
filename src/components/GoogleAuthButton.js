'use client';

import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';

const GOOGLE_CLIENT_ID = (
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ''
).trim();
const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.3V6.6H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.4l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
      />
    </svg>
  );
}

export default function GoogleAuthButton({
  onSuccess,
  onError,
  disabled = false,
}) {
  const { googleLogin } = useAuth();
  const toast = useToast();
  const buttonContainerRef = useRef(null);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  const googleLoginRef = useRef(googleLogin);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
    googleLoginRef.current = googleLogin;
  });

  const [gisReady, setGisReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      return;
    }

    let isMounted = true;

    const initGisButton = () => {
      if (!isMounted || !window.google?.accounts?.id || !buttonContainerRef.current) {
        return;
      }

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          if (!response?.credential) {
            const msg = 'Google sign-in was cancelled or did not return a token.';
            onErrorRef.current?.(msg);
            toast.error(msg);
            return;
          }

          setSubmitting(true);
          onErrorRef.current?.('');
          try {
            const user = await googleLoginRef.current(response.credential);
            toast.success('Signed in with Google.');
            onSuccessRef.current?.(user);
          } catch (err) {
            const msg = err.message || 'Google sign-in failed.';
            onErrorRef.current?.(msg);
            toast.error(msg);
          } finally {
            if (isMounted) {
              setSubmitting(false);
            }
          }
        },
        error_callback: () => {
          const msg = 'Google sign-in was cancelled or blocked by the browser.';
          onErrorRef.current?.(msg);
        },
      });

      const containerWidth = buttonContainerRef.current.offsetWidth || 360;
      buttonContainerRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(buttonContainerRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width: Math.min(Math.max(containerWidth, 240), 400),
      });

      setGisReady(true);
    };

    if (window.google?.accounts?.id) {
      initGisButton();
      return () => {
        isMounted = false;
      };
    }

    let script = document.querySelector(`script[src="${GIS_SCRIPT_SRC}"]`);
    if (!script) {
      script = document.createElement('script');
      script.src = GIS_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    const handleLoad = () => initGisButton();
    const handleError = () => {
      if (isMounted) {
        onErrorRef.current?.('Unable to load Google Sign-In script.');
      }
    };

    script.addEventListener('load', handleLoad);
    script.addEventListener('error', handleError);

    return () => {
      isMounted = false;
      script.removeEventListener('load', handleLoad);
      script.removeEventListener('error', handleError);
    };
  }, [toast]);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          const msg =
            'Google Sign-In is not configured yet (missing NEXT_PUBLIC_GOOGLE_CLIENT_ID).';
          onError?.(msg);
          toast.error(msg);
        }}
        className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F7F7F7] disabled:opacity-50"
      >
        <GoogleGlyph />
        <span>Continue with Google</span>
      </button>
    );
  }

  return (
    <div className="relative w-full">
      <div
        ref={buttonContainerRef}
        className={`flex min-h-[44px] w-full items-center justify-center overflow-hidden rounded-[10px] ${
          disabled || submitting ? 'pointer-events-none opacity-60' : ''
        }`}
      />
      {!gisReady && !submitting ? (
        <div className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#666666]">
          <GoogleGlyph />
          <span>Loading Google Sign-In...</span>
        </div>
      ) : null}
      {submitting ? (
        <p className="mt-2 text-center text-xs text-[#666666]">
          Verifying Google account...
        </p>
      ) : null}
    </div>
  );
}
