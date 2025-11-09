import { useState, useEffect, useCallback } from "react"
import { JobInteractionsService } from "../client"

export interface JobInteraction {
  job_id: string
  title: string
  company: string
  location: string
  salary: string
  type: string
  last_modified: string
  status: string
  saved: boolean
  applied: boolean
}

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<JobInteraction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await JobInteractionsService.getInteractions()
      setNotifications(data as JobInteraction[])
    } catch (err) {
      console.error('Failed to fetch notifications:', err)
      setError('Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }, [])

  const saveJob = useCallback(async (jobId: string, saved: boolean = true) => {
    try {
      // Find the current notification to preserve the applied state
      const currentNotification = notifications.find(n => n.job_id === jobId)
      
      await JobInteractionsService.createOrUpdateInteraction({
        jobId,
        saved,
        applied: currentNotification?.applied, // Preserve applied state
      })
      await fetchNotifications() // Refresh notifications
      return true
    } catch (err) {
      console.error('Failed to save job:', err)
      return false
    }
  }, [fetchNotifications, notifications])

  const applyToJob = useCallback(async (jobId: string, applied: boolean = true) => {
    try {
      // Find the current notification to preserve the saved state
      const currentNotification = notifications.find(n => n.job_id === jobId)
      
      await JobInteractionsService.createOrUpdateInteraction({
        jobId,
        applied,
        saved: currentNotification?.saved, // Preserve saved state
      })
      await fetchNotifications() // Refresh notifications
      return true
    } catch (err) {
      console.error('Failed to apply to job:', err)
      return false
    }
  }, [fetchNotifications, notifications])

  const updateJobInteraction = useCallback(async (
    jobId: string, 
    saved?: boolean, 
    applied?: boolean
  ) => {
    try {
      await JobInteractionsService.createOrUpdateInteraction({
        jobId,
        saved,
        applied,
      })
      await fetchNotifications() // Refresh notifications
      return true
    } catch (err) {
      console.error('Failed to update job interaction:', err)
      return false
    }
  }, [fetchNotifications])

  // Load notifications on mount
  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications])

  // Calculate counts
  const appliedJobsCount = notifications.filter(n => n.applied).length
  const savedJobsCount = notifications.filter(n => n.saved).length

  // Helper functions for checking job status
  const isJobApplied = useCallback((jobId: string) => {
    return notifications.some(notification => 
      notification.job_id === jobId && notification.applied
    )
  }, [notifications])

  const isJobSaved = useCallback((jobId: string) => {
    return notifications.some(notification => 
      notification.job_id === jobId && notification.saved
    )
  }, [notifications])

  return {
    notifications,
    loading,
    error,
    appliedJobsCount,
    savedJobsCount,
    saveJob,
    applyToJob,
    updateJobInteraction,
    isJobApplied,
    isJobSaved,
    refetch: fetchNotifications,
  }
}