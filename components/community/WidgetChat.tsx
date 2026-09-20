"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { Spinner } from "@/components/ui/Spinner";

function WidgetBotElement({ serverId, channelId }: { serverId: string; channelId: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // WidgetBot requires its legacy, non-hyphenated tag. Let its script own
    // this DOM subtree instead of asking React to render an unknown HTML tag.
    const widget = document.createElement("widgetbot");
    widget.setAttribute("server", serverId);
    widget.setAttribute("channel", channelId);
    widget.setAttribute("width", "100%");
    widget.setAttribute("height", "100%");
    widget.setAttribute("aria-label", "Discord community chat provided by WidgetBot");
    widget.style.cssText = "display: block; width: 100%; height: 100%";
    container.appendChild(widget);

    // The pinned wrapper scans once on script load; cached scripts do not
    // run again when React reopens chat or mounts a different channel.
    const embedWindow = window as Window & { widgetbot?: { register: () => void } };
    embedWindow.widgetbot?.register();

    return () => container.replaceChildren();
  }, [serverId, channelId]);

  return <div ref={containerRef} className="h-full w-full" />;
}

export function WidgetChat({ serverId, channelId }: { serverId: string; channelId: string }) {
  const [scriptReady, setScriptReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 15000);
    return () => window.clearTimeout(timer);
  }, []);

  return <div className="relative h-[min(680px,75svh)] min-h-[420px] bg-[#202225]">
    <Script src="https://cdn.jsdelivr.net/npm/@widgetbot/html-embed@1.3.1" strategy="afterInteractive" onReady={() => setScriptReady(true)} onError={() => setFailed(true)} />
    {!scriptReady && !failed && !slow && <div role="status" className="absolute inset-0 flex items-center justify-center gap-3 text-sm text-white/80"><Spinner label="Loading community chat" /> Loading community chat...</div>}
    {(failed || (!scriptReady && slow)) ? <div role="alert" className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center"><p className="font-semibold text-white">Chat could not be loaded</p><p className="max-w-sm text-sm leading-6 text-white/70">A connection or browser restriction may be blocking WidgetBot. You can still open this channel in Discord.</p><button type="button" onClick={() => window.location.reload()} className="rounded-lg border border-white/20 px-4 py-2 text-sm text-white">Reload page</button></div> : <WidgetBotElement key={`${serverId}:${channelId}`} serverId={serverId} channelId={channelId} />}
  </div>;
}
