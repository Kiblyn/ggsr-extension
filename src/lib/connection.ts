export type Status =
  | 'connecting' | 'connected' | 'disconnected' | 'denied';

type ConnectionOptions = {
    url: string;
    onMessage: (msg: any) => void;
    onStatus?: (s: Status) => void;
};

const MAX_BACKOFF_MS = 30_000;
const HEARTBEAT_MS = 20_000;

export class WSConnection {
    private ws: WebSocket | null = null;
    private secretToken?: string;
    private attempt = 0;
    private heartbeat?: ReturnType<typeof setInterval> | null = null;
    private retry?: ReturnType<typeof setTimeout> | null = null;

    constructor(private options: ConnectionOptions) {}

    close(): void {
        this.secretToken = undefined;
        if (this.retry) clearTimeout(this.retry);
        this.retry = null;
        if (this.heartbeat) clearInterval(this.heartbeat);
        this.heartbeat = null;
        this.attempt = 0;

        const ws = this.ws;
        this.ws = null;
        if (ws) {ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null; ws.close();}
        this.options.onStatus?.('disconnected');
    }

    send(msg: any): boolean {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(msg));
            return true;
        }
        return false;
    }

    open(token: string): void {
        // already connected or connecting with the same token
        if (this.ws && this.secretToken === token && this.ws.readyState <= WebSocket.OPEN) return; 

        this.close();
        this.secretToken = token;
        this.options.onStatus?.('connecting');

        const ws = new WebSocket(`${this.options.url}?token=${token}`);
        this.ws = ws;

        ws.onopen = () => {
            if (this.ws !== ws) return;
            this.options.onStatus?.('connected');
            this.attempt = 0;
            this.heartbeat = setInterval(() => {this.send({ t: "ping" });}, HEARTBEAT_MS);
        };

        ws.onmessage = (event) => {
            if (this.ws !== ws) return;
            try {
                this.options.onMessage(JSON.parse(event.data));
            } catch (err) {
                console.error("Failed to parse WebSocket message:", err);
            }
        };

        ws.onerror = (err) => {
            if (this.ws !== ws) return;
            console.error("WebSocket error:", err);
        };

        ws.onclose = (e) => {
            if (this.ws != ws) return;
            this.ws = null;
            if (this.heartbeat) clearInterval(this.heartbeat);
            this.heartbeat = null;

            if (!this.secretToken) return; // user input, connection closing

            if (e.code === 4401 || e.code === 4403 || e.code === 4426) {
                this.options.onStatus?.('denied');
                return;
            }
            this.options.onStatus?.('disconnected');
            this.retry = setTimeout(() => this.open(this.secretToken!), Math.min(1000 * 2 ** this.attempt++, MAX_BACKOFF_MS));
            // maybe add jitter
        };
    }
}