class Utils {
    static getUA(): string {
        return typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    }

    static isIOS(): boolean {
        const ua = Utils.getUA();
        return /iPhone|iPad|iPod/i.test(ua);
    }

    static isAndroid(): boolean {
        const ua = Utils.getUA();
        return /Android/i.test(ua);
    }

}

export default Utils;
