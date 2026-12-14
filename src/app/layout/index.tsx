import { Outlet } from "react-router-dom";
import { HomeHeader } from "~widgets/tandaHeader";
import "~app/index.css";

export const GenericLayout = () => {
  return (
    <div className="bg-surface min-h-screen">
      <HomeHeader />
      <main className="w-full max-w-[1168px] mx-auto">
        <Outlet />
      </main>
    </div>
  );
};

export const InterLayout = () => {
  return (
    <div className="bg-surface min-h-screen">
      <main className="w-full max-w-[1168px] mx-auto">
        <Outlet />
      </main>
    </div>
  );
};
