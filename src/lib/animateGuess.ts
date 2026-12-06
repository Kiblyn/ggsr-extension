export function animateGuess(rounds: HTMLElement, initialRound: number) {
    let currentRound = initialRound;

    async function runAnimation() {
        await tick();
        const finished = rounds.querySelectorAll(
            ".ggsr_round[data-status='finished'], .ggsr_round[data-status='missed']",
        );
        const prev = finished[finished.length - 1];
        const current = rounds.querySelector(
            `.ggsr_round[data-status='current']`,
        );
        if (!prev || !current) return;
        const icon = rounds.querySelector("img");
        const info = rounds.querySelector(".ggsr_player_info");
        const all = [rounds, prev, icon, info, current];
        try {
            all.forEach((el) => {
                el?.getAnimations().forEach((animation) => animation.cancel());
            });
            const oldColor = "var(--ds-color-yellow-50)";
            const newColor =
                prev.getAttribute("data-status") === "finished"
                    ? "var(--ds-color-green-70)"
                    : "var(--ds-color-red-70)";
            const holdOldColorPrev = prev.animate(
                [{ backgroundColor: oldColor }, { backgroundColor: oldColor }],
                { duration: 400, fill: "forwards" },
            );
            const oldColor2 =
                "linear-gradient(to bottom, oklch(from var(--ds-color-black-100) l c h/25%) 0, oklch(from var(--ds-color-black-100) l c h/15%) 2rem)";
            const holdOldColorCurrent = current.animate(
                [
                    { backgroundColor: oldColor2 },
                    { backgroundColor: oldColor2 },
                ],
                { duration: 1000, fill: "forwards" },
            );

            const start: (Animation | undefined)[] = [
                rounds.animate([{ height: "3.2em" }], {
                    duration: 400,
                    easing: "ease-in-out",
                    fill: "forwards",
                }),
                prev.animate(
                    [{ width: "calc(1.5 * 100%/var(--round-count))" }],
                    { duration: 400, easing: "ease-in-out", fill: "forwards" },
                ),
                icon?.animate(
                    [{ width: "2.5em", transform: "translateX(-10%)" }],
                    { duration: 400, easing: "ease-in-out", fill: "forwards" },
                ),
                info?.animate([{ width: "3.5em" }], {
                    duration: 400,
                    easing: "ease-in-out",
                    fill: "forwards",
                }),
                prev.animate([{ transform: "translateY(10%)" }], {
                    delay: 400,
                    duration: 300,
                    easing: "ease-in-out",
                    fill: "forwards",
                }),
                prev.animate(
                    [
                        { backgroundColor: oldColor },
                        { backgroundColor: newColor },
                    ],
                    {
                        delay: 600,
                        duration: 300,
                        easing: "ease-out",
                        fill: "forwards",
                    },
                ),
            ];
            await Promise.all(start.map((animation) => animation?.finished));
            holdOldColorPrev?.cancel();

            await prev.animate([{ transform: "translateY(0%)" }], {
                duration: 100,
                easing: "ease-in-out",
                fill: "forwards",
            })?.finished;

            const end: (Animation | undefined)[] = [
                rounds.animate([{ height: "2em" }], {
                    delay: 120,
                    duration: 300,
                    easing: "ease-in-out",
                    fill: "forwards",
                }),
                icon?.animate([{ width: "1.5em" }], {
                    delay: 120,
                    duration: 300,
                    easing: "ease-in-out",
                    fill: "forwards",
                }),
                info?.animate([{ width: "5em" }], {
                    delay: 120,
                    duration: 300,
                    easing: "ease-in-out",
                    fill: "forwards",
                }),
                current.animate(
                    [
                        { backgroundColor: oldColor2 },
                        { backgroundColor: "var(--ds-color-yellow-50)" },
                    ],
                    {
                        delay: 200,
                        duration: 400,
                        easing: "ease-in-out",
                        fill: "forwards",
                    },
                ),
                prev.animate([{ width: "calc(100%/var(--round-count))" }], {
                    delay: 120,
                    duration: 300,
                    easing: "ease-in-out",
                    fill: "forwards",
                }),
            ];
            await Promise.all(end.map((animation) => animation?.finished));
            holdOldColorCurrent?.cancel();
        } finally {
            all.forEach((el) => el?.getAnimations().forEach((a) => a.cancel()));
        }
    }
    return {
        update(newRound: number) {
            if (newRound > currentRound) {
                currentRound = newRound;
                runAnimation();
            }
        },
    };
}