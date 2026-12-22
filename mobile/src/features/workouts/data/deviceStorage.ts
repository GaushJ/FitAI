import { Platform } from "react-native";
import { Directory, File, Paths } from "expo-file-system";

/**
 * Small synchronous JSON store for workout data that stays on the phone (the
 * workout in progress, custom exercises): one file per key in the app's
 * documents folder, or localStorage on web. Synchronous on purpose, like web's
 * localStorage, so the logger can save on every tap. SecureStore isn't used:
 * it caps values at about 2 KB and this isn't secret.
 */
export interface DeviceStorage {
  read<T>(key: string, fallback: T): T;
  write(key: string, value: unknown): void;
  remove(key: string): void;
}

function parse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const webStorage: DeviceStorage = {
  read: (key, fallback) => parse(typeof localStorage === "undefined" ? null : localStorage.getItem(key), fallback),
  write: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
  remove: (key) => localStorage.removeItem(key),
};

function createFileStorage(): DeviceStorage {
  const folder = new Directory(Paths.document, "workouts");
  const fileFor = (key: string) => new File(folder, `${key.replace(/[^a-zA-Z0-9_-]/g, "_")}.json`);

  return {
    read(key, fallback) {
      const file = fileFor(key);
      return file.exists ? parse(file.textSync(), fallback) : fallback;
    },
    write(key, value) {
      if (!folder.exists) folder.create({ intermediates: true });
      const file = fileFor(key);
      if (!file.exists) file.create();
      file.write(JSON.stringify(value));
    },
    remove(key) {
      const file = fileFor(key);
      if (file.exists) file.delete();
    },
  };
}

export const deviceStorage: DeviceStorage = Platform.OS === "web" ? webStorage : createFileStorage();
