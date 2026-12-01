export function trackLandingEvent(event: string, placement?: string) {
  const { gtag } = window as Window & {
    gtag?: (command: "event", event: string, parameters?: { placement: string }) => void;
  };

  gtag?.("event", event, placement ? { placement } : undefined);
}
