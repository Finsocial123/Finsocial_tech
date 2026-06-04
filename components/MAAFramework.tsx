import React from "react";
import MAAFrameworkMoniter from "./MAAFrameworkMoniter";
import MAAFrameworkPhone from "./MAAFrameworkPhone";
import { useMediaQuery } from "react-responsive";

const MAAFramework = () => {
  const isMoniter = useMediaQuery({ minWidth: 768 });

  return isMoniter ? <MAAFrameworkMoniter /> : <MAAFrameworkPhone />;
};

export default MAAFramework;
