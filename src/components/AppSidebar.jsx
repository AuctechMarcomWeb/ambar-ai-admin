/* eslint-disable prettier/prettier */
import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { CSidebar, CSidebarBrand, CSidebarHeader } from "@coreui/react";
import { AppSidebarNav } from "./AppSidebarNav";
import logo from "../assets/auctech-logo.png";
import useNav from "../_nav";

const AppSidebar = () => {
  const navigation = useNav();
  const dispatch = useDispatch();
  const unfoldable = useSelector((state) => state.sidebarUnfoldable);
  const sidebarShow = useSelector((state) => state.sidebarShow);

  return (
    <>
      {/* Overlay backdrop on mobile */}
      {sidebarShow && (
        <div
          onClick={() => dispatch({ type: "set", sidebarShow: false })}
          style={{
            display: "none",
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.45)",
            zIndex: 2,
          }}
          className=""
        />
      )}

      <CSidebar
        style={{ zIndex: 3 }}
        className="border-end"
        colorScheme="dark"
        position="fixed"
        unfoldable={unfoldable}
        visible={sidebarShow}
        onVisibleChange={(v) => dispatch({ type: "set", sidebarShow: v })}
      >
        <CSidebarHeader
          style={{
            backgroundColor: "#ffffff",
            padding: 0,
            borderBottom: "1px solid #e0e0e0",
          }}
        >
          {/* <CSidebarBrand
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "6px 10px",
              minHeight: "70px",
              backgroundColor: "#ffffff",
              width: "100%",
            }}
            to="/"
          > */}
          <CSidebarBrand
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              paddingLeft: 5,
              paddingRight: 5,
              margin: 0,
              height: "35px",
              minHeight: "35px",
              width: "100%",
              backgroundColor: "#ffffff",
              overflow: "hidden",
              boxSizing: "border-box",
            }}
            to="/"
          >
            {/* <img
              src={logo}
              alt="Logo"
              style={{
                maxWidth: "75%",
                maxHeight: "64px",
                objectFit: "contain",
                display: "block",
                margin: "0 auto",
              }}
            /> */}
            <img
              src={logo}
              alt="Logo"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                display: "block",
                margin: 0,
                padding: 0,
              }}
            />
          </CSidebarBrand>
        </CSidebarHeader>
        <AppSidebarNav items={navigation} />

        {/* <div
          style={{
            marginTop: "auto",
            margin: "auto 8px 8px 8px",
            padding: "10px 8px",
            textAlign: "center",
            color: "#e5e7eb",
            background: "rgba(255, 255, 255, 0.08)",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            borderRadius: "8px",
            fontSize: "11px",
            fontWeight: "600",
            lineHeight: "16px",
            letterSpacing: "0.2px",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
          }}
        >
          Creative Express Facilities Mgmt. Services LLC
        </div> */}
      </CSidebar>
    </>
  );
};

export default React.memo(AppSidebar);
