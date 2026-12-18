import { useState, useEffect } from 'react';

/**
 * useLocalStorage – a custom hook built from useState + useEffect.
 *
 * Works exactly like useState, but the value is also saved to
 * Local Storage and restored on the next visit.
 *
 *   const [tasks, setTasks] = useLocalStorage('tasks', []);
 *
 * Why a LAZY initial state (a function passed to useState)?
 * --------------------------------------------------------
 * The Week 7 sample code loads tasks inside a useEffect. That works, but
 * the first render briefly has an empty list, and the "save" effect runs
 * with [] before the "load" effect's update arrives. In React 18
 * StrictMode (development) effects run twice, which can wipe the saved
 * list. Reading Local Storage inside the useState initializer runs once,
 * synchronously, before the first render – so there is no flicker and
 * nothing gets overwritten.
 *
 * @param {string} key            Local Storage key
 * @param {*} initialValue        default value (or a function returning it)
 * @param {(v:any)=>any} validate optional function to clean stored data
 */
export default function useLocalStorage(key, initialValue, validate = (v) => v) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) return validate(JSON.parse(raw));
    } catch (err) {
      console.warn(`useLocalStorage: could not read "${key}"`, err);
    }
    return typeof initialValue === 'function' ? initialValue() : initialValue;
  });

  // Save whenever the value (or key) changes
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn(`useLocalStorage: could not save "${key}"`, err);
    }
  }, [key, value]);

  // Keep several open tabs in sync (the 'storage' event fires in OTHER tabs)
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== key || e.newValue === null) return;
      try {
        setValue(validate(JSON.parse(e.newValue)));
      } catch {
        /* ignore malformed data */
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage); // cleanup on unmount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return [value, setValue];
}
