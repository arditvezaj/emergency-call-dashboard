"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"
import type { EmergencyCenter } from "@/lib/types"

interface AuthContextType {
  user: User | null
  center: EmergencyCenter | null
  isLoading: boolean
  signOut: () => Promise<void>
  refreshCenter: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [center, setCenter] = useState<EmergencyCenter | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  const fetchCenter = async (userId: string) => {
    const { data } = await supabase
      .from("emergency_centers")
      .select("*")
      .eq("user_id", userId)
      .single()

    setCenter(data)
  }

  const refreshCenter = async () => {
    if (user) {
      await fetchCenter(user.id)
    }
  }

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      
      if (user) {
        await fetchCenter(user.id)
      }
      
      setIsLoading(false)
    }

    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null)
        
        if (session?.user) {
          await fetchCenter(session.user.id)
        } else {
          setCenter(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [supabase])

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setCenter(null)
  }

  return (
    <AuthContext.Provider value={{ user, center, isLoading, signOut, refreshCenter }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
