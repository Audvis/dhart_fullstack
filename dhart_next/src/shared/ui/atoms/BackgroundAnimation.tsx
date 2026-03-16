"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const BackgroundAnimation = () => {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const isDark = !mounted || resolvedTheme === "dark";

    return (
        <div className="fixed inset-0 -z-50 overflow-hidden pointer-events-none">
            <div
                className={`absolute top-[-50%] left-[-50%] w-[200%] h-[200%] animate-subtle-gradient blur-3xl bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] ${
                    isDark
                        ? "opacity-40 from-primary/30 via-background-dark to-background-dark"
                        : "opacity-20 from-primary/20 via-background-light to-background-light"
                }`}
            />
            <div className="absolute top-0 left-0 w-full h-full bg-[url('/noise.png')] opacity-[0.03] mix-blend-overlay" />
        </div>
    );
};

export default BackgroundAnimation;
