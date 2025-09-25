import { useEffect, useState } from "react";

export const useDeviceType = () => {
  const [device, setDevice] = useState("desktop"); // default

  useEffect(() => {
    const checkDevice = () => {
      setDevice(window.innerWidth < 768 ? "mobile" : "desktop");
    };

    checkDevice(); // Initial check
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, []);

  return device;
};
