import { useState, useEffect } from 'react';

const images = [
    'rose.png',
    'dove.png',
    'go-and-sin-no-more.png',
    'no-weapon-formed.png'
];

function AmbientEffects() {

    const [effect, setEffect] = useState(null);

    useEffect(() => {

        let appearanceTimer;
        let disappearanceTimer;

        function scheduleNextAppearance() {

            const delay = Math.floor(
                Math.random() * 75001
            ) + 45000;

            appearanceTimer = setTimeout(() => {

                // Randomly select an image
                const image = images[
                    Math.floor(Math.random() * images.length)
                ];

                // Random horizontal position
                const x = Math.random() * 60 + 20;

                // Random vertical position
                const y = Math.random() * 60 + 20;

                // Random image size
                const size = Math.floor(
                    Math.random() * 81
                ) + 100;

                setEffect({
                    image,
                    x,
                    y,
                    size
                });

                disappearanceTimer = setTimeout(() => {

                    setEffect(null);

                    scheduleNextAppearance();

                }, 30000);

            }, delay);

        }

        scheduleNextAppearance();

        return () => {
            clearTimeout(appearanceTimer);
            clearTimeout(disappearanceTimer);
        };

    }, []);

    return (
        <div className="ambient-effects">

            {effect && (
                <img
                    src={`${import.meta.env.BASE_URL}images/${effect.image}`}
                    className="ambient-image"
                    style={{
                        left: `${effect.x}%`,
                        top: `${effect.y}%`,
                        transform: 'translate(-50%, -50%)',
                        width: ['go-and-sin-no-more.png', 'no-weapon-formed.png'].includes(effect.image)
    ? 'min(85vw, 450px)'
    : `clamp(60px, ${effect.size / 10}vw, ${effect.size}px)`
                    }}
                    alt=""
                    aria-hidden="true"
                />
            )}

        </div>
    );

}

export default AmbientEffects;