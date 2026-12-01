// import React, { useState, useEffect, useContext } from "react";
// import { useNavigate } from "react-router-dom";
// import { AutoComplete, Input } from "antd";
// import { SearchOutlined } from "@ant-design/icons";
// import { AppContext } from "../Context/AppContext";
// import useNav from "../_nav";

// const MenuSearch = () => {
//   const [searchTerm, setSearchTerm] = useState("");
//   const [options, setOptions] = useState([]);
//   const navigate = useNavigate();
//   const { user } = useContext(AppContext);
//   const navigation = useNav();

//   // Flatten navigation structure
//   const getAllMenuItems = (navItems) => {
//     const items = [];
//     const processItem = (item, parent = "") => {
//       const currentPath = parent ? `${parent} > ${item.name}` : item.name;
//       if (item.to) {
//         items.push({
//           name: item.name,
//           path: currentPath,
//           route: item.to,
//           parent: parent,
//         });
//       }
//       if (item.items && Array.isArray(item.items)) {
//         item.items.forEach((subItem) => {
//           if (subItem) processItem(subItem, currentPath);
//         });
//       }
//     };
//     navItems.forEach((item) => {
//       if (item) processItem(item);
//     });
//     return items;
//   };

//   // Search and format options
//   useEffect(() => {
//     if (searchTerm.trim().length < 2) {
//       setOptions([]);
//       return;
//     }

//     const searchLower = searchTerm.toLowerCase();
//     const allMenuItems = getAllMenuItems(navigation);

//     const filtered = allMenuItems.filter((item) => {
//       const nameLower = item.name.toLowerCase();
//       const pathLower = item.path.toLowerCase();
//       return nameLower.includes(searchLower) || pathLower.includes(searchLower);
//     });

//     // Format for Ant Design AutoComplete
//     const formattedOptions = filtered.map((item) => ({
//       value: item.name,
//       label: (
//         <div className="flex items-center py-1">
//           <div className="flex-1">
//             <div className="text-sm font-semibold text-gray-900">{item.name}</div>
//             {item.parent && (
//               <div className="text-xs text-gray-500">{item.path}</div>
//             )}
//           </div>
//           <div className="text-xs text-gray-400 ml-2">→</div>
//         </div>
//       ),
//       route: item.route,
//     }));

//     setOptions(formattedOptions);
//   }, [searchTerm, navigation, user]);

//   const handleSelect = (value, option) => {
//     setSearchTerm("");
//     navigate(option.route);
//   };

//   return (
//     <div className="hidden md:block flex-1 max-w-2xl mx-4">
//       <AutoComplete
//         value={searchTerm}
//         options={options}
//         onSelect={handleSelect}
//         onChange={setSearchTerm}
//         onSearch={setSearchTerm}
//         style={{ width: "100%" }}
//         popupClassName="menu-search-dropdown"
//         notFoundContent={
//           searchTerm.length >= 2 ? (
//             <div className="py-8 text-center text-gray-500">
//               <SearchOutlined className="text-2xl text-gray-300 mb-2" />
//               <div className="text-sm font-semibold text-gray-700">
//                 No menus found for "{searchTerm}"
//               </div>
//               <div className="text-xs text-gray-400 mt-1">
//                 Try Dashboard, Tenants, Partners, Reports, etc.
//               </div>
//             </div>
//           ) : null
//         }
//       >
//         <Input
//           size="large"
//           prefix={<SearchOutlined className="text-gray-400" />}
//           placeholder="Search menus, pages..."
//           className="rounded-lg"
//           style={{
//             backgroundColor: "#f3f4f6",
//             borderColor: "#e5e7eb",
//           }}
//         />
//       </AutoComplete>

//       <style jsx global>{`
//         .menu-search-dropdown .ant-select-item {
//           padding: 8px 12px;
//         }
//         .menu-search-dropdown .ant-select-item-option-selected {
//           background-color: #f3f4f6;
//           border-left: 3px solid #3b82f6;
//         }
//         .menu-search-dropdown .ant-select-item-option-active {
//           background-color: #f9fafb;
//         }
//       `}</style>
//     </div>
//   );
// };

// export default MenuSearch;



import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AutoComplete, Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import useNav from "../_nav";

// Flatten navigation structure
const getAllMenuItems = (navItems = []) => {
  const items = [];

  const processItem = (item, parent = "") => {
    if (!item) return;

    const currentPath = parent
      ? `${parent} > ${item.name}`
      : item.name;

    if (item.to) {
      items.push({
        name: item.name,
        path: currentPath,
        route: item.to,
        parent,
      });
    }

    if (Array.isArray(item.items)) {
      item.items.forEach((subItem) => {
        processItem(subItem, currentPath);
      });
    }
  };

  navItems.forEach((item) => processItem(item));

  return items;
};

// Create signature using only relevant navigation properties
const getNavigationSignature = (items = []) => {
  return JSON.stringify(
    items.map((item) => ({
      name: item?.name,
      to: item?.to,
      items: getNavigationSignature(item?.items || []),
    }))
  );
};

const MenuSearch = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const navigate = useNavigate();
  const navigation = useNav();

  // Stable navigation signature
  const navigationSignature = getNavigationSignature(
    Array.isArray(navigation) ? navigation : []
  );

  // Flatten menus only when actual menu structure changes
  const allMenuItems = useMemo(() => {
    return getAllMenuItems(
      Array.isArray(navigation) ? navigation : []
    );
  }, [navigationSignature]);

  // Calculate search options without useEffect or setState
  const options = useMemo(() => {
    const searchLower = searchTerm.trim().toLowerCase();

    if (searchLower.length < 2) {
      return [];
    }

    const filtered = allMenuItems.filter((item) => {
      const nameLower = item.name?.toLowerCase() || "";
      const pathLower = item.path?.toLowerCase() || "";

      return (
        nameLower.includes(searchLower) ||
        pathLower.includes(searchLower)
      );
    });

    return filtered.map((item) => ({
      value: item.name,
      label: (
        <div className="flex items-center py-1">
          <div className="flex-1">
            <div className="text-sm font-semibold text-gray-900">
              {item.name}
            </div>

            {item.parent && (
              <div className="text-xs text-gray-500">
                {item.path}
              </div>
            )}
          </div>

          <div className="text-xs text-gray-400 ml-2">
            →
          </div>
        </div>
      ),
      route: item.route,
    }));
  }, [searchTerm, allMenuItems]);

  const handleSelect = (value, option) => {
    if (!option?.route) return;

    setSearchTerm("");
    navigate(option.route);
  };

  return (
    <div className="hidden md:block flex-1 max-w-2xl mx-4">
      <AutoComplete
        value={searchTerm}
        options={options}
        onSelect={handleSelect}
        onChange={setSearchTerm}
        style={{ width: "100%" }}
        popupClassName="menu-search-dropdown"
        notFoundContent={
          searchTerm.trim().length >= 2 ? (
            <div className="py-8 text-center text-gray-500">
              <SearchOutlined className="text-2xl text-gray-300 mb-2" />

              <div className="text-sm font-semibold text-gray-700">
                No menus found for "{searchTerm}"
              </div>

              <div className="text-xs text-gray-400 mt-1">
                Try Dashboard, Tenants, Partners, Reports, etc.
              </div>
            </div>
          ) : null
        }
      >
        <Input
          size="large"
          prefix={
            <SearchOutlined className="text-gray-400" />
          }
          placeholder="Search menus, pages..."
          className="rounded-lg"
          style={{
            backgroundColor: "#f3f4f6",
            borderColor: "#e5e7eb",
          }}
        />
      </AutoComplete>

      <style jsx global>{`
        .menu-search-dropdown .ant-select-item {
          padding: 8px 12px;
        }

        .menu-search-dropdown .ant-select-item-option-selected {
          background-color: #f3f4f6;
          border-left: 3px solid #3b82f6;
        }

        .menu-search-dropdown .ant-select-item-option-active {
          background-color: #f9fafb;
        }
      `}</style>
    </div>
  );
};

export default MenuSearch;
