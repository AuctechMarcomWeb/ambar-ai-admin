import React, { Suspense, useContext } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { CContainer, CSpinner } from '@coreui/react'

// routes config
import routes from '../routes'
import { AppContext } from '../Context/AppContext'

const getMenuAccess = (menuAccess) => {
  if (!menuAccess) return {}
  if (typeof menuAccess === 'object') return menuAccess

  try {
    return JSON.parse(menuAccess)
  } catch (error) {
    console.error('Invalid menuAccess JSON:', error)
    return {}
  }
}

const AccessDenied = () => (
  <CContainer className="py-5 text-center">
    <h4 className="mb-2">Access denied</h4>
    <p className="text-medium-emphasis mb-0">
      You do not have permission to view this page.
    </p>
  </CContainer>
)

const ProtectedRoute = React.memo(({ route, user }) => {
  const RouteElement = route.element

  if (!route.permissionKey) {
    return <RouteElement />
  }

  const menuAccess = getMenuAccess(user?.menuAccess)
  const normalizedRole = String(user?.role || user?.roles?.[0] || '')
    .trim()
    .toLowerCase()
    .replace(/[\s_-]/g, '')
  const isAdminUser =
    ['admin', 'superadmin'].includes(normalizedRole) || user?.isAdmin === true
  const hasAccess = isAdminUser || !!menuAccess[route.permissionKey]

  return hasAccess ? <RouteElement /> : <AccessDenied />
})

const AppContent = () => {
  const { user } = useContext(AppContext)

  if (!user) {
    return (
      <div style={{ backgroundColor: '#F7F7F7', padding: 'clamp(8px, 2vw, 16px)', minHeight: 'calc(100vh - 56px)' }}>
        <CSpinner color="primary" />
      </div>
    )
  }

  return (
    <>
      <div style={{ backgroundColor: '#F7F7F7', padding: 'clamp(8px, 2vw, 16px)', minHeight: 'calc(100vh - 56px)' }}>
        <Suspense fallback={<CSpinner color="primary" />}>
          <Routes>
            {routes.map((route, idx) => {
              return (
                route.element && (
                  <Route
                    key={idx}
                    path={route.path}
                    exact={route.exact}
                    name={route.name}
                    element={<ProtectedRoute route={route} user={user} />}
                  />
                )
              )
            })}
            <Route path="/" element={<Navigate to="dashboard" replace />} />
          </Routes>
        </Suspense>
      </div>
    </>
  )
}

export default React.memo(AppContent)
