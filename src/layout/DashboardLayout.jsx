import React, { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import client from '../api'
import Sidebar from './Sidebar'
import Header from './Header'
import { itemForPath, pathForItem } from './navigation'
import { useMemo } from 'react'

const DEFAULT_ACCOUNT = 'northwind'

// Adds the current account to any path that needs it. /api/me is per user,
// not per account, so it goes through untouched.
function withAccount(path, account) {
  if (path.startsWith('/api/me')) return path
  if (path.includes('account=')) return path
  const joiner = path.includes('?') ? '&' : '?'
  return `${path}${joiner}account=${encodeURIComponent(account)}`
}

export default function DashboardLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  const [account, setAccount] = useState(DEFAULT_ACCOUNT)
  const [me, setMe] = useState(null)
  const [customers, setCustomers] = useState(null) // Add shared customers state
  const [activeItem, setActiveItem] = useState(() => itemForPath(location.pathname))
  const [collapsed, setCollapsed] = useState(false)

  const api = useMemo(() => ({
    get: (path) => client.get(withAccount(path, account)),
    patch: (path, body) => client.patch(path, body),
  }), [account])

  useEffect(() => {
    let cancelled = false
    api.get('/api/me').then((user) => {
      if (!cancelled) setMe(user)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    setCustomers(null)
    api.get('/api/customers').then((data) => {
      if (!cancelled) setCustomers(data)
    })
    return () => {
      cancelled = true
    }
  }, [api])

  useEffect(() => {
    const target = pathForItem(activeItem)
    if (target !== location.pathname) {
      navigate(target)
    }
  }, [activeItem])

  useEffect(() => {
    const current = itemForPath(location.pathname)
    if (current !== activeItem) {
      setActiveItem(current)
    }
  }, [location.pathname])

  const accounts = me ? me.accounts : []

    const outletContext = useMemo(
    () => ({ api, account, me, customers, setCustomers }),
    [api, account, me, customers]
  )



  return (
    <div className={`shell ${collapsed ? 'shell--collapsed' : ''}`}>
      <Sidebar
        activeItem={activeItem}
        collapsed={collapsed}
        onSelect={setActiveItem}
        onToggleCollapse={() => setCollapsed((value) => !value)}
      />
      <div className="shell__main">
        <Header
          activeItem={activeItem}
          account={account}
          accounts={accounts}
          me={me}
          onChangeAccount={setAccount}
        />
        <main className="content">
          <Outlet context={outletContext} />
        </main>
      </div>
    </div>
  )
}
