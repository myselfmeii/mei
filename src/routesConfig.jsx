import { lazy } from "react";
import qubynade from "./assets/qubynade.webp";
import qubyeyetest from "./assets/qubyeyetest.webp";
import qubythumbsup from "./assets/qubythumbsup.gif";
import qubysong from "./assets/qubysong.gif";
import qubyno from "./assets/qubyno.gif";
import qubywalksad from "./assets/qubywalksad.gif";
import qubyhit1 from "./assets/qubyhit1.gif";
import qubycrycorner from "./assets/qubycrycorner.webp";
import qubysit from "./assets/qubysit.webp";

const Home = lazy(() => import("./Home"));
const SaveQuby = lazy(() => import("./component/savequby/SaveQuby"));
const Eyetest = lazy(() => import("./component/eyetest/Eyetest"));
const NPAT = lazy(() => import("./component/npat/NPAT"));
const Dotx = lazy(() => import("./component/dotx/Dotx"));
const SongGame = lazy(() => import("./component/songgame/SongGame"));
const Resume = lazy(() => import("./component/resume/Resume"));
const InnerVoice = lazy(() => import("./component/innervoice/InnerVoice"));
const Matchstick = lazy(() => import("./component/matchstick/MatchStick"));
const StroopEffectGame = lazy(() =>
  import("./component/stroopeffect/StroopEffectGame")
);

const routes = [
  {
    path: "/",
    element: <Home />,
    device: "all",
  },

  {
    path: "/home",
    element: <Home />,
    device: "all",

  },

  {
    path: "/eyetest",
    element: <Eyetest />,
    img: qubyeyetest,
    device: "desktop" 
  },
  {
    path: "/stroopeffect",
    element: <StroopEffectGame />,
    img: qubysit,
    device: "desktop"
  },
  {
    path: "/innervoice",
    element: <InnerVoice />,
    img: qubyno,
    device: "desktop"
  },
  {
    path: "/savequby",
    element: <SaveQuby />,
    img: qubywalksad,
    device: "desktop"
  },

  {
    path: "/matchstick",
    element: <Matchstick />,
    img: qubycrycorner,
    device: "desktop"
  },
  {
    path: "/getintouch",
    element: <Resume />,
    // img: qubythumbsup,
    device: "all",

  },
  {
    path: "/songgame",
    element: <SongGame />,
    img: qubysong,
    device: "desktop"
  },
  // {
  //   path: '/dotsnbox',
  //   element: <Dotx />,
  //   img: qubythumbsup,
  // },
  // {
  //   path: '/npat/*',  //  will handle all NPAT sub-routes
  //   element: <NPAT />,
  // }
];

export default routes;
