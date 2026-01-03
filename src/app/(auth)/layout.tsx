export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-white dark:bg-background relative overflow-hidden p-4">
            {/* Floating animated gradient shapes */}
            <div className="absolute inset-0 overflow-hidden">
                {/* Shape 1 - Top Left - Purple to Pink */}
                <div
                    className="absolute rounded-full opacity-30"
                    style={{
                        width: '400px',
                        height: '400px',
                        background: 'linear-gradient(45deg, oklch(0.65 0.25 280), oklch(0.70 0.20 320))',
                        filter: 'blur(60px)',
                        top: '-100px',
                        left: '-100px',
                        animation: 'floatShape 20s infinite ease-in-out',
                        animationDelay: '0s'
                    }}
                />

                {/* Shape 2 - Bottom Right - Blue to Cyan */}
                <div
                    className="absolute rounded-full opacity-35"
                    style={{
                        width: '350px',
                        height: '350px',
                        background: 'linear-gradient(45deg, oklch(0.60 0.20 250), oklch(0.70 0.15 200))',
                        filter: 'blur(60px)',
                        bottom: '-80px',
                        right: '-80px',
                        animation: 'floatShape 20s infinite ease-in-out',
                        animationDelay: '-5s'
                    }}
                />

                {/* Shape 3 - Center - Purple gradient */}
                <div
                    className="absolute rounded-full opacity-25"
                    style={{
                        width: '300px',
                        height: '300px',
                        background: 'linear-gradient(45deg, oklch(0.70 0.22 290), oklch(0.65 0.20 260))',
                        filter: 'blur(60px)',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        animation: 'floatShape 20s infinite ease-in-out',
                        animationDelay: '-10s'
                    }}
                />

                {/* Shape 4 - Top Right - Pink to Yellow */}
                <div
                    className="absolute rounded-full opacity-30"
                    style={{
                        width: '250px',
                        height: '250px',
                        background: 'linear-gradient(45deg, oklch(0.75 0.20 320), oklch(0.80 0.15 90))',
                        filter: 'blur(60px)',
                        top: '20%',
                        right: '10%',
                        animation: 'floatShape 20s infinite ease-in-out',
                        animationDelay: '-15s'
                    }}
                />
            </div>

            {/* Content */}
            <div className="w-full max-w-md relative z-10">
                <div className="text-center mb-8 animate-fade-in-up">
                    <h1
                        className="text-6xl font-extrabold bg-gradient-to-r from-primary via-purple-500 to-secondary bg-clip-text text-transparent mb-3 tracking-tight"
                        style={{
                            filter: 'drop-shadow(0 10px 25px rgba(139, 92, 246, 0.5)) drop-shadow(0 0 40px rgba(139, 92, 246, 0.3))',
                        }}
                    >
                        Tick8 Plus
                    </h1>
                    <p className="text-muted-foreground text-base font-medium">
                        Vendor Dashboard
                    </p>
                </div>

                {/* Direct children render */}
                {children}
            </div>
        </div>
    );
}
