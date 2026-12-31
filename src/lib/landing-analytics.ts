export function trackLandingEvent(event: string, placement?: string) {
  const { gtag } = window as Window & {
    gtag?: (command: "event", event: string, parameters?: { placement: string }) => void;
  };

  gtag?.("event", event, placement ? { placement } : undefined);
}

export function trackCompletedRegistration() {
  const { fbq } = window as Window & {
    fbq?: (command: "track", event: "CompleteRegistration", data: {
      content_name: string;
      status: boolean;
    }) => void;
  };

  try {
    fbq?.("track", "CompleteRegistration", {
      content_name: "Cardápio Fácil - teste 10 dias",
      status: true,
    });
  } catch {
    // A tracking error must not turn a successful signup into a failed one.
  }
}
