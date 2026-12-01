import { legacy_createStore as createStore } from "redux";

const initialState = {
  sidebarShow: true,
  sidebarUnfoldable: false,
};

const changeState = (state = initialState, action) => {
  switch (action.type) {
    case "set":
      return {
        ...state,
        sidebarShow:
          action.sidebarShow !== undefined
            ? action.sidebarShow
            : state.sidebarShow,
        sidebarUnfoldable:
          action.sidebarUnfoldable !== undefined
            ? action.sidebarUnfoldable
            : state.sidebarUnfoldable,
      };

    default:
      return state;
  }
};

const store = createStore(changeState);

export default store;
