import React from "react";
import { useDeviceType } from "./useDeviceType";
import NotSupported from "./NotSupported";

const DeviceGuard = ({ allowedDevice, children }) => {
  const device = useDeviceType();

  if (allowedDevice === "all" || allowedDevice === device) {
    return children;
  }

  return <NotSupported device={device} />;
};

export default DeviceGuard;
