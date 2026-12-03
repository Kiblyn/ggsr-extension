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

        const getGGSRDuelsId: () => string | null = () => {
            const params = new URL(window.location.href).searchParams;
            return params.has("ggsr-duels") ? params.get("gameId") : null;
        };

        const getPaths = async () => {
            const gameId = new URL(window.location.href).searchParams.get("gameId");
            if (!gameId) return { selfPaths: [], oppPaths: [] };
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
                        console.log("received paths: ", paths);
                        document.removeEventListener(`${__EXT_NAME__}:paths`, listener);
                        if (paths) 
                            pathCache.set(gameId, { selfPaths: paths[0], oppPaths: paths[1] });
                        resolve({ selfPaths: paths?.[0] ?? [], oppPaths: paths?.[1] ?? [] });
                    }
                };
                document.addEventListener(`${__EXT_NAME__}:paths`, listener);
            });
        };

        const onSave = (encodedPath: string) => {
            const gameId = getGGSRDuelsId();
            if (!gameId) return;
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
            getGGSRDuelsId,
            getPaths,
            onSave
        });
    }
});
    