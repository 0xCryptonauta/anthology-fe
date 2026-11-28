import { Link } from "react-router-dom";
import { SidePanel } from "./SidePanel";
import { WalletConnector } from "./WalletConnector";
import { useConnection } from "wagmi";
import { LOCAL_USER_PATH } from "@src/utils/constants";
import { APP } from "@src/utils/appVariant";
import { useAppDispatch, useAppSelector } from "@src/store/utils/hooks";
import { CurrentPaths } from "@src/types/common";
import { updateCurrentPath } from "@src/store/slices/userSlice";
import { useHideOnScroll } from "@src/hooks/useHideOnScroll";

export const Header = () => {
  const { isConnected, address } = useConnection();
  const { isIconToLocal } = useAppSelector((state) => state.dapp);
  const { hidden } = useHideOnScroll();

  const dispatch = useAppDispatch();

  const handleOnClick = (newCurrentPath: CurrentPaths) => {
    dispatch(updateCurrentPath(newCurrentPath));

    // Push new history entry without changing URL
    window.history.pushState(
      { currentPath: newCurrentPath }, // Store component name in history.state
      "", // Unused title
      window.location.pathname // Keep URL as `/`
    );
  };

  return (
    <nav
      className={`navbar app-header ${
        hidden ? "app-header--hidden" : ""
      }`}
      data-bs-theme="dark"
    >
      <div className="container-fluid">
        <Link
          className="navbar-brand"
          to="/"
          onClick={() => {
            if (isConnected && !isIconToLocal) {
              handleOnClick(`user/${address}`);
            } else {
              handleOnClick(LOCAL_USER_PATH);
            }
          }}
        >
          <img
            src={APP.appIcon60}
            alt={APP.name}
            width="30"
            height="29"
            className="d-inline-block align-text-top"
            style={{ marginLeft: "5px", width: "30px", height: "29px" }}
          />
        </Link>

        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <WalletConnector />
          <SidePanel />
        </div>
      </div>
    </nav>
  );
};
