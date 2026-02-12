
import { useState, useEffect } from 'react'
import { getAttributes, Attribute } from '@/lib/services/attributes'

// Simple in-memory cache to prevent redundant fetches across components
let cachedAttributes: Attribute[] | null = null
let fetchPromise: Promise<Attribute[]> | null = null

export function useAttributes() {
  const [attributes, setAttributes] = useState<Attribute[]>(cachedAttributes || [])
  const [loading, setLoading] = useState(!cachedAttributes)

  useEffect(() => {
    if (cachedAttributes) {
      setAttributes(cachedAttributes)
      setLoading(false)
      return
    }

    if (!fetchPromise) {
      fetchPromise = getAttributes().then((data) => {
        cachedAttributes = data
        return data
      })
    }

    fetchPromise.then((data) => {
      setAttributes(data)
      setLoading(false)
    })
  }, [])

  const getColorHex = (name: string): string => {
    if (!name) return ''
    const colorDef = attributes.find(a => a.name.toLowerCase() === 'color')
    if (!colorDef) return name
    
    // Parse values if stringified JSON
    let values: Record<string, string> = {}
    if (typeof colorDef.values === 'string') {
        try {
            values = JSON.parse(colorDef.values)
        } catch (e) {
            console.error("Failed to parse color attributes", e)
            values = {}
        }
    } else {
        values = colorDef.values as Record<string, string>
    }

    // Try case-insensitive lookup
    const foundKey = Object.keys(values).find(k => k.toLowerCase() === name.toLowerCase())
    return foundKey ? values[foundKey] : name
  }

  return { attributes, loading, getColorHex }
}
