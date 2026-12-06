export function saveSetting(key, value) {

    try {

        localStorage.setItem(
            `roseBible_${key}`,
            JSON.stringify(value)
        );

    } catch (error) {

        console.error('Unable to save setting:', error);

    }

}


export function loadSetting(key, defaultValue) {

    try {

        const savedValue = localStorage.getItem(
            `roseBible_${key}`
        );

        return savedValue !== null
            ? JSON.parse(savedValue)
            : defaultValue;

    } catch (error) {

        return defaultValue;

    }

}