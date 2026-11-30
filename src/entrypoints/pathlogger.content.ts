import { installPathLogger } from "@/lib/pathlogger";

const pathCache = new Map<string, { selfPaths: string[][] | null; oppPaths: string[][] | null; }>();

export default defineContentScript({
    matches: ['*://*.geoguessr.com/*'],
	world: 'MAIN',
    runAt: "document_start",
    main() {

        const selfSettings = {
            style: "gradient",
            gradStart: "#AAAAFF",
            gradMiddle: "#1717d5",
            gradEnd: "#02026c",
            thickness: 10
        };

        const oppSettings = {
            style: "gradient",
            gradStart: "#FFAAAA",
            gradMiddle: "#e80a0a",
            gradEnd: "#6d0303",
            thickness: 5
        };

        const isGGSRDuels = () => (window.location.href.includes("ggsr-duels"));

        const getPaths = async (gameId: string) => {
            if (pathCache.has(gameId)) return pathCache.get(gameId);
            document.dispatchEvent(new CustomEvent(`${__EXT_NAME__}:getPaths`, { detail: { gameId } }));
            return new Promise((resolve) => {
                const timeout = setTimeout(() => {
                    document.removeEventListener(`${__EXT_NAME__}:paths`, listener);
                    resolve({ selfPaths: [], oppPaths: [] });
                }, 5000);
                const listener = async (event: Event) => {
                    const { gameId: id, paths } = (event as CustomEvent<{ gameId: string; paths: [string[][], string[][]] | null }>).detail;
                    if (id === gameId) {
                        clearTimeout(timeout);
                        document.removeEventListener(`${__EXT_NAME__}:paths`, listener);
                        if (paths) 
                            pathCache.set(gameId, { selfPaths: paths[0], oppPaths: paths[1] });
                        resolve({ selfPaths: paths?.[0] ?? [], oppPaths: paths?.[1] ?? [] });
                    }
                };
                document.addEventListener(`${__EXT_NAME__}:paths`, listener);
            });
        };

        const onSave = (gameId: string, encodedPath: string) => {
            document.dispatchEvent(new CustomEvent(`${__EXT_NAME__}:sendPath`, {
                detail: {
                    gameId,
                    encodedPath
                }
            }));
        };

        installPathLogger({
            selfSettings,
            oppSettings,
            isGGSRDuels,
            getPaths,
            onSave
        });
    }
});
    