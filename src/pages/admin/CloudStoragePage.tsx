import { useEffect, useMemo, useState } from 'react'
import ClickableCard from '../../components/shared/ClickableCard'
import {
  HardDrive,
  Search,
  Trash2,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  Database,
  Users,
  LayoutGrid,
  List,
  AlertCircle,
  Cloud,
  RefreshCw,
  Clock,
  Folder,
  ShieldCheck,
  X,
  Upload,
  Eye,
  Pencil,
  Copy,
  Check,
} from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import InlineLoader, { ButtonLoader } from '../../components/shared/InlineLoader'
import { adminApi } from '../../lib/api/providers'
import { ConfirmModal } from '../../components/shared/ConfirmModal'

type MediaType = 'ALL' | 'IMAGE' | 'DOCUMENT'
type ViewMode = 'grid' | 'list'

type MediaFile = {
  name: string
  path: string
  url?: string
  type: Exclude<MediaType, 'ALL'>
  folder?: string
  size?: number
  lastModified?: string | null
  ownerId?: string
  ownerName?: string
  businessName?: string
  source?: string
  linkedItem?: string | null
}

type OwnerSummary = {
  ownerId: string
  ownerName: string
  businessName: string
  count: number
  totalSize: number
}

type TenantOption = {
  id: string
  businessName: string
}

export default function CloudStoragePage() {
  const [view, setView] = useState<ViewMode>('grid')
  const [search, setSearch] = useState('')
  const [filterFolder, setFilterFolder] = useState('all')
  const [filterOwner, setFilterOwner] = useState('all')
  const [filterType, setFilterType] = useState<MediaType>('ALL')
  const [selectedPaths, setSelectedPaths] = useState<string[]>([])
  const [confirmDelete, setConfirmDelete] = useState<MediaFile | null>(null)
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false)
  const [previewFile, setPreviewFile] = useState<MediaFile | null>(null)
  const [editFile, setEditFile] = useState<MediaFile | null>(null)
  const [editName, setEditName] = useState('')
  const [editFolder, setEditFolder] = useState('')
  const [editTenantId, setEditTenantId] = useState('')
  const [bulkAssignTenantId, setBulkAssignTenantId] = useState('')
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [uploadFiles, setUploadFiles] = useState<File[]>([])
  const [uploadFolder, setUploadFolder] = useState('general')
  const [customUploadFolder, setCustomUploadFolder] = useState('')
  const [uploadTenantId, setUploadTenantId] = useState('')
  const [copiedUrl, setCopiedUrl] = useState(false)
  const [triggeringBackup, setTriggeringBackup] = useState(false)
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(24)
  const [isRefreshing, setIsRefreshing] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const queryClient = useQueryClient()

  const {
    data: backupStatusRes,
    isLoading: isBackupLoading,
    refetch: refetchBackupStatus,
  } = useQuery({
    queryKey: ['admin-cloud-backup-status'],
    queryFn: () => adminApi.getCloudBackupStatus(false),
    staleTime: 120_000,
    refetchOnWindowFocus: false,
  })

  const backupData = backupStatusRes?.data

  const mediaQueryParams = useMemo(
    () => ({
      page,
      limit,
      search: debouncedSearch || undefined,
      folder: filterFolder,
      owner: filterOwner,
      type: filterType,
    }),
    [page, limit, debouncedSearch, filterFolder, filterOwner, filterType]
  )

  const {
    data: mediaRes,
    isLoading,
    isFetching,
    isError,
    refetch: refetchMedia,
  } = useQuery({
    queryKey: ['admin-media', mediaQueryParams],
    queryFn: () => adminApi.getMedia(mediaQueryParams),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    placeholderData: (prev) => prev,
  })

  const media: MediaFile[] = mediaRes?.data ?? []
  const owners: OwnerSummary[] = mediaRes?.owners ?? []
  const tenants: TenantOption[] = mediaRes?.tenants ?? []
  const pagination = mediaRes?.pagination ?? { page: 1, limit, total: media.length, pages: 1 }
  const stats = mediaRes?.stats ?? {
    totalFiles: media.length,
    totalSize: media.reduce((sum, f) => sum + (Number(f.size) || 0), 0),
    imageCount: media.filter((f) => f.type === 'IMAGE').length,
    documentCount: media.filter((f) => f.type === 'DOCUMENT').length,
  }

  const handleForceRefresh = async () => {
    setIsRefreshing(true)
    try {
      const [freshMedia, freshBackup] = await Promise.all([
        adminApi.getMedia({ ...mediaQueryParams, refresh: true }),
        adminApi.getCloudBackupStatus(true),
      ])
      queryClient.setQueryData(['admin-media', mediaQueryParams], freshMedia)
      queryClient.setQueryData(['admin-cloud-backup-status'], freshBackup)
      toast.success('Storage index refreshed.')
    } catch {
      toast.error('Failed to refresh storage index.')
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleTriggerManualBackup = async () => {
    setTriggeringBackup(true)
    const toastId = toast.loading('Creating database backup...')

    try {
      const res: any = await adminApi.triggerCloudBackup()
      toast.success(res?.message || 'Backup completed successfully.', {
        id: toastId,
      })
      await refetchBackupStatus()
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || err?.message || 'Backup failed.',
        { id: toastId }
      )
    } finally {
      setTriggeringBackup(false)
    }
  }

  const uploadMutation = useMutation({
    mutationFn: (formData: FormData) => adminApi.uploadMedia(formData),
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({ queryKey: ['admin-media'] })
      toast.success(res?.message || 'Files uploaded to MinIO.')
      setShowUploadModal(false)
      setUploadFiles([])
      setCustomUploadFolder('')
      setUploadTenantId('')
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to upload files.')
    },
  })

  const updateMutation = useMutation({
    mutationFn: (payload: { path: string; newName?: string; newFolder?: string; tenantId?: string }) =>
      adminApi.updateMedia(payload),
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({ queryKey: ['admin-media'] })
      toast.success(res?.message || 'File updated in MinIO.')
      setEditFile(null)
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to update file.')
    },
  })

  const assignMutation = useMutation({
    mutationFn: ({ paths, tenantId }: { paths: string[]; tenantId: string }) =>
      adminApi.assignMediaProvider(paths, tenantId),
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({ queryKey: ['admin-media'] })
      setSelectedPaths([])
      setBulkAssignTenantId('')
      toast.success(res?.message || 'Provider assigned.')
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to assign provider.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (path: string) => adminApi.deleteMedia(path),
    onSuccess: (_res, deletedPath) => {
      queryClient.invalidateQueries({ queryKey: ['admin-media'] })
      setSelectedPaths((prev) => prev.filter((p) => p !== deletedPath))
      toast.success('File deleted successfully.')
      setConfirmDelete(null)
    },
    onError: () => {
      toast.error('Failed to delete file.')
    },
  })

  const bulkDeleteMutation = useMutation({
    mutationFn: (paths: string[]) => adminApi.bulkDeleteMedia(paths),
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({ queryKey: ['admin-media'] })
      setSelectedPaths([])
      setConfirmBulkDelete(false)
      toast.success(res?.message || 'Selected files deleted.')
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to delete selected files.')
    },
  })

  const formatSize = (bytes = 0) => {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
    const units = ['B', 'KB', 'MB', 'GB', 'TB']
    const index = Math.min(
      Math.floor(Math.log(bytes) / Math.log(1024)),
      units.length - 1
    )
    return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 2)} ${units[index]}`
  }

  const formatDate = (date?: string) => {
    if (!date) return 'Not available'
    const parsed = new Date(date)
    return Number.isNaN(parsed.getTime())
      ? 'Not available'
      : parsed.toLocaleString()
  }

  const totalSize = Number(stats.totalSize || 0)
  const totalFilesCount = Number(stats.totalFiles || 0)

  const folders = useMemo(
    () => ['all', ...(mediaRes?.folders || [])],
    [mediaRes?.folders]
  )

  const filteredMedia = media

  const imageCount = Number(stats.imageCount || 0)
  const documentCount = Number(stats.documentCount || 0)

  const clearFilters = () => {
    setSearch('')
    setDebouncedSearch('')
    setFilterFolder('all')
    setFilterOwner('all')
    setFilterType('ALL')
    setPage(1)
  }

  const hasActiveFilters =
    search !== '' || filterFolder !== 'all' || filterOwner !== 'all' || filterType !== 'ALL'

  const toggleSelectPath = (path: string) => {
    setSelectedPaths((prev) =>
      prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path]
    )
  }

  const allVisibleSelected =
    filteredMedia.length > 0 &&
    filteredMedia.every((file) => selectedPaths.includes(file.path))

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(filteredMedia.map((f) => f.path))
      setSelectedPaths((prev) => prev.filter((p) => !visibleSet.has(p)))
    } else {
      const merged = new Set([...selectedPaths, ...filteredMedia.map((f) => f.path)])
      setSelectedPaths(Array.from(merged))
    }
  }

  const openEditModal = (file: MediaFile) => {
    setEditFile(file)
    setEditName(file.name)
    setEditFolder(file.folder || 'general')
    const isKnownTenant = tenants.some((t) => t.id === file.ownerId)
    setEditTenantId(isKnownTenant ? file.ownerId || '' : '')
  }

  const handleCopyUrl = async (url?: string) => {
    if (!url) return
    try {
      await navigator.clipboard.writeText(url)
      setCopiedUrl(true)
      toast.success('File URL copied to clipboard.')
      setTimeout(() => setCopiedUrl(false), 1800)
    } catch {
      toast.error('Failed to copy URL.')
    }
  }

  const handleSubmitUpload = (e: React.FormEvent) => {
    e.preventDefault()
    if (uploadFiles.length === 0) {
      toast.error('Please select at least one file.')
      return
    }
    const targetFolder =
      uploadFolder === '__custom__'
        ? customUploadFolder.trim() || 'general'
        : uploadFolder
    const formData = new FormData()
    uploadFiles.forEach((f) => formData.append('files', f))
    formData.append('folder', targetFolder)
    if (uploadTenantId) formData.append('tenantId', uploadTenantId)
    uploadMutation.mutate(formData)
  }

  const BackupTarget = ({
    name,
    icon: Icon,
    connected,
    error,
    description,
    accent = false,
  }: {
    name: string
    icon: React.ElementType
    connected?: boolean
    error?: string
    description: string
    accent?: boolean
  }) => (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50/70 p-3.5">
      <div className="flex min-w-0 items-start gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
            accent
              ? 'bg-emerald-100 text-emerald-700'
              : 'border border-gray-100 bg-white text-gray-600'
          }`}
        >
          <Icon size={17} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-800">{name}</p>
          <p className="mt-0.5 text-xs text-gray-500">{description}</p>
          {error && !connected && (
            <p className="mt-1 break-words text-xs text-amber-700">{error}</p>
          )}
        </div>
      </div>
      <span
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-medium ${
          connected
            ? 'bg-emerald-50 text-emerald-700'
            : 'bg-amber-50 text-amber-700'
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            connected ? 'bg-emerald-500' : 'bg-amber-500'
          }`}
        />
        {connected ? 'Connected' : 'Unavailable'}
      </span>
    </div>
  )

  const FileIcon = ({ file }: { file: MediaFile }) => (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
        file.type === 'IMAGE'
          ? 'bg-emerald-50 text-emerald-600'
          : file.folder === 'certs'
            ? 'bg-blue-50 text-blue-600'
            : 'bg-gray-100 text-gray-500'
      }`}
    >
      {file.type === 'IMAGE' ? <ImageIcon size={19} /> : <FileText size={19} />}
    </div>
  )

  const FileActions = ({ file }: { file: MediaFile }) => (
    <div className="flex items-center gap-1 rounded-lg bg-white/95 p-0.5 shadow-sm backdrop-blur-sm">
      <button
        type="button"
        onClick={() => setPreviewFile(file)}
        title="Preview file"
        aria-label={`Preview ${file.name}`}
        className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 transition hover:bg-emerald-50 hover:text-emerald-700"
      >
        <Eye size={15} />
      </button>
      <button
        type="button"
        onClick={() => openEditModal(file)}
        title="Rename or move file"
        aria-label={`Edit ${file.name}`}
        className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 transition hover:bg-sky-50 hover:text-sky-700"
      >
        <Pencil size={15} />
      </button>
      {file.url && (
        <a
          href={file.url}
          target="_blank"
          rel="noreferrer"
          title="Open file"
          aria-label={`Open ${file.name}`}
          className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 transition hover:bg-emerald-50 hover:text-emerald-700"
        >
          <ExternalLink size={15} />
        </a>
      )}
      <button
        type="button"
        onClick={() => setConfirmDelete(file)}
        title="Delete file"
        aria-label={`Delete ${file.name}`}
        className="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 transition hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 size={15} />
      </button>
    </div>
  )

  return (
    <div className="space-y-6 pb-12 pt-2">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-medium text-emerald-700">
            <HardDrive size={14} />
            Storage management
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
            Cloud Storage
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage uploaded files and monitor your database backups.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <Upload size={15} />
            Upload File
          </button>
          <button
            type="button"
            disabled={isRefreshing}
            onClick={() => void handleForceRefresh()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw size={15} className={isRefreshing || isFetching ? 'animate-spin' : ''} />
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <ClickableCard
          to="/admin/cloud-storage"
          className="rounded-xl bg-[#C8F3DC] p-4 shadow-sm"
        >
          <div className="flex items-center gap-2 text-emerald-950/75">
            <Database size={16} />
            <span className="text-xs font-medium">Total files</span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-emerald-950">
            {totalFilesCount}
          </p>
          <p className="mt-1 text-xs text-emerald-900/70">Stored objects</p>
        </ClickableCard>

        <ClickableCard
          to="/admin/cloud-storage"
          className="rounded-xl bg-[#CBE6FF] p-4 shadow-sm"
        >
          <div className="flex items-center gap-2 text-sky-950/75">
            <HardDrive size={16} />
            <span className="text-xs font-medium">Storage used</span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-sky-950">
            {formatSize(totalSize)}
          </p>
          <p className="mt-1 text-xs text-sky-900/70">Combined file size</p>
        </ClickableCard>

        <div className="col-span-2 rounded-xl bg-[#FCE8B2] p-4 shadow-sm sm:col-span-1">
          <div className="flex items-center gap-2 text-amber-950/75">
            <ImageIcon size={16} />
            <span className="text-xs font-medium">File breakdown</span>
          </div>
          <div className="mt-3 flex items-center gap-4">
            <div>
              <p className="text-xl font-semibold text-amber-950">{imageCount}</p>
              <p className="text-xs text-amber-900/70">Images</p>
            </div>
            <div className="h-8 w-px bg-amber-900/15" />
            <div>
              <p className="text-xl font-semibold text-amber-950">{documentCount}</p>
              <p className="text-xs text-amber-900/70">Documents</p>
            </div>
          </div>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="flex flex-col gap-3 bg-[#FCEFD9] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#C8F3DC] text-emerald-900">
              <Database size={19} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-900">
                Database backups
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Automatic backup every 6 hours
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void refetchBackupStatus()}
              disabled={isBackupLoading}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 px-3 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={13}
                className={isBackupLoading ? 'animate-spin' : ''}
              />
              Refresh status
            </button>
            <button
              type="button"
              onClick={handleTriggerManualBackup}
              disabled={triggeringBackup}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {triggeringBackup ? (
                <ButtonLoader size={13} />
              ) : (
                <Cloud size={14} />
              )}
              {triggeringBackup ? 'Creating backup...' : 'Run backup'}
            </button>
          </div>
        </div>

        <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
          <BackupTarget
            name="MinIO storage"
            icon={HardDrive}
            connected={backupData?.minio?.connected}
            error={backupData?.minio?.error}
            description={`${backupData?.minio?.files?.length || 0} stored snapshots`}
          />
          <BackupTarget
            name="Cloudflare R2"
            icon={Cloud}
            connected={backupData?.cloudflareR2?.connected}
            error={backupData?.cloudflareR2?.error}
            description={`${backupData?.cloudflareR2?.files?.length || 0} offsite snapshots`}
            accent
          />
        </div>

        <div className="flex flex-col gap-1 border-t border-gray-100 px-4 py-3 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p>
            Last backup:{' '}
            <span className="font-medium text-gray-700">
              {backupData?.lastBackupTime
                ? formatDate(backupData.lastBackupTime)
                : 'No backup recorded'}
            </span>
          </p>
          <p className="flex items-center gap-1.5">
            <Clock size={13} />
            Click Refresh status to check latest snapshots
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Stored files</h2>
            <p className="mt-1 text-xs text-gray-500">
              Showing {filteredMedia.length} of {pagination.total} matching files
              {pagination.total !== totalFilesCount ? ` (${totalFilesCount} total)` : ''}
              {isFetching && !isLoading ? ' · Updating...' : ''}
            </p>
          </div>
          <div className="flex items-center gap-1 self-start rounded-lg border border-gray-200 bg-gray-50 p-1">
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-label="Grid view"
              aria-pressed={view === 'grid'}
              className={`flex h-8 w-9 items-center justify-center rounded-md transition ${
                view === 'grid'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-gray-400 hover:text-gray-700'
              }`}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              aria-label="List view"
              aria-pressed={view === 'list'}
              className={`flex h-8 w-9 items-center justify-center rounded-md transition ${
                view === 'list'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-gray-400 hover:text-gray-700'
              }`}
            >
              <List size={16} />
            </button>
          </div>
        </div>

        <div className="space-y-3 border-b border-gray-100 bg-gray-50/50 p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-[minmax(200px,1fr)_190px_220px_auto]">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search files, paths, or uploaders..."
                className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/10"
              />
            </div>
            <div className="relative">
              <Folder
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <select
                value={filterFolder}
                onChange={(e) => {
                  setFilterFolder(e.target.value)
                  setPage(1)
                }}
                className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-700 outline-none focus:border-emerald-400"
              >
                {folders.map((folder) => (
                  <option key={folder} value={folder}>
                    {folder === 'all' ? 'All folders' : folder}
                  </option>
                ))}
              </select>
            </div>
            <div className="relative">
              <Users
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <select
                value={filterOwner}
                onChange={(e) => {
                  setFilterOwner(e.target.value)
                  setPage(1)
                }}
                aria-label="Filter by provider or uploader"
                className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-700 outline-none focus:border-emerald-400"
              >
                <option value="all">All providers / uploaders</option>
                {owners.map((owner) => (
                  <option key={owner.ownerId} value={owner.ownerId}>
                    {owner.businessName} ({owner.count})
                  </option>
                ))}
                {tenants
                  .filter((t) => !owners.some((o) => o.ownerId === t.id))
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.businessName} (0)
                    </option>
                  ))}
              </select>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
              >
                <X size={14} />
                Clear filters
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { value: 'ALL', label: 'All files', count: totalFilesCount },
                  { value: 'IMAGE', label: 'Images', count: imageCount },
                  { value: 'DOCUMENT', label: 'Documents', count: documentCount },
                ] as const
              ).map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => {
                    setFilterType(type.value)
                    setPage(1)
                  }}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    filterType === type.value
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {type.label}
                  <span
                    className={`text-[10px] ${
                      filterType === type.value
                        ? 'text-emerald-600'
                        : 'text-gray-400'
                    }`}
                  >
                    {type.count}
                  </span>
                </button>
              ))}
            </div>

            {filteredMedia.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAllVisible}
                    className="h-3.5 w-3.5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  Select visible
                </label>
                {selectedPaths.length > 0 && (
                  <>
                    <div className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-1">
                      <select
                        value={bulkAssignTenantId}
                        onChange={(e) => setBulkAssignTenantId(e.target.value)}
                        aria-label="Assign selected files to provider"
                        className="h-7 rounded border border-emerald-200 bg-white px-2 text-xs text-gray-700 outline-none focus:border-emerald-500"
                      >
                        <option value="">Assign to provider...</option>
                        {tenants.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.businessName}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={!bulkAssignTenantId || assignMutation.isPending}
                        onClick={() =>
                          assignMutation.mutate({
                            paths: selectedPaths,
                            tenantId: bulkAssignTenantId,
                          })
                        }
                        className="inline-flex h-7 items-center gap-1 rounded bg-emerald-600 px-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {assignMutation.isPending ? <ButtonLoader size={12} /> : null}
                        Assign ({selectedPaths.length})
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConfirmBulkDelete(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
                    >
                      <Trash2 size={13} />
                      Delete selected ({selectedPaths.length})
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          {isLoading ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center gap-3">
              <InlineLoader size={36} message="Loading files..." />
              <p className="text-xs text-gray-400">Retrieving stored files</p>
            </div>
          ) : isError ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center text-center">
              <AlertCircle size={30} className="mb-3 text-red-400" />
              <h3 className="text-sm font-semibold text-gray-800">
                Unable to load files
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Something went wrong while retrieving storage objects.
              </p>
              <button
                type="button"
                onClick={() => void refetchMedia()}
                className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Try again
              </button>
            </div>
          ) : filteredMedia.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center px-4 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                <Folder size={22} />
              </div>
              <h3 className="text-sm font-semibold text-gray-800">
                {hasActiveFilters ? 'No matching files' : 'No files yet'}
              </h3>
              <p className="mt-1 max-w-xs text-xs leading-5 text-gray-500">
                {hasActiveFilters
                  ? 'Try changing your search or filters to find what you need.'
                  : 'Files uploaded to your Hlynk storage will appear here.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-3 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : view === 'grid' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredMedia.map((file) => {
                const isSelected = selectedPaths.includes(file.path)
                return (
                  <div
                    key={file.path}
                    className={`group min-w-0 overflow-hidden rounded-xl border bg-white transition hover:border-emerald-200 hover:shadow-sm ${
                      isSelected ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-gray-200'
                    }`}
                  >
                    <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-gray-50">
                      <label
                        className="absolute left-3 top-3 z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-white/90 shadow-sm backdrop-blur-sm"
                        title="Select file"
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectPath(file.path)}
                          className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setPreviewFile(file)}
                        className="flex h-full w-full items-center justify-center focus:outline-none"
                      >
                        {file.type === 'IMAGE' && file.url ? (
                          <img
                            src={file.url}
                            alt={file.name}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-2">
                            <FileIcon file={file} />
                            <span className="text-[10px] font-medium uppercase tracking-wide text-gray-400">
                              {file.name?.split('.').pop()} file
                            </span>
                          </div>
                        )}
                      </button>
                      <div className="absolute right-3 top-3 z-10 flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                        <FileActions file={file} />
                      </div>
                    </div>

                    <div className="space-y-3 p-3.5">
                      <div className="min-w-0">
                        <p
                          className="truncate text-sm font-medium text-gray-800"
                          title={file.name}
                        >
                          {file.name}
                        </p>
                        <p
                          className="mt-1 truncate text-xs text-gray-400"
                          title={file.path}
                        >
                          {file.path}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
                        <div className="flex min-w-0 items-center gap-1.5 text-xs text-gray-500">
                          <Users size={13} className="shrink-0 text-emerald-600" />
                          <span className="truncate font-medium text-gray-700" title={file.businessName || file.ownerName}>
                            {file.businessName || file.ownerName || 'Unassigned'}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-gray-700">
                          {formatSize(file.size)}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="w-10 px-3 py-3">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={toggleSelectAllVisible}
                        aria-label="Select all visible files"
                        className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                    </th>
                    <th className="px-3 py-3 text-xs font-medium text-gray-500">File</th>
                    <th className="px-3 py-3 text-xs font-medium text-gray-500">Folder</th>
                    <th className="px-3 py-3 text-xs font-medium text-gray-500">Type</th>
                    <th className="px-3 py-3 text-xs font-medium text-gray-500">Uploader / Business</th>
                    <th className="px-3 py-3 text-xs font-medium text-gray-500">Size</th>
                    <th className="px-3 py-3 text-right text-xs font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredMedia.map((file) => {
                    const isSelected = selectedPaths.includes(file.path)
                    return (
                      <tr
                        key={file.path}
                        className={`transition hover:bg-gray-50/70 ${isSelected ? 'bg-emerald-50/40' : ''}`}
                      >
                        <td className="px-3 py-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectPath(file.path)}
                            aria-label={`Select ${file.name}`}
                            className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                          />
                        </td>
                        <td className="max-w-[280px] px-3 py-3">
                          <button
                            type="button"
                            onClick={() => setPreviewFile(file)}
                            className="flex min-w-0 items-center gap-3 text-left"
                          >
                            <FileIcon file={file} />
                            <div className="min-w-0">
                              <p
                                className="truncate text-sm font-medium text-gray-800 hover:text-emerald-700"
                                title={file.name}
                              >
                                {file.name}
                              </p>
                              <p
                                className="mt-0.5 truncate text-xs text-gray-400"
                                title={file.path}
                              >
                                {file.path}
                              </p>
                            </div>
                          </button>
                        </td>
                        <td className="px-3 py-3 text-xs text-gray-600">
                          {file.folder || '—'}
                        </td>
                        <td className="px-3 py-3">
                          <span className="rounded-md bg-gray-100 px-2 py-1 text-[11px] font-medium text-gray-600">
                            {file.type}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-xs text-gray-600">
                          <p className="font-medium text-gray-800">
                            {file.businessName || file.ownerName || 'Unassigned'}
                          </p>
                          {file.linkedItem && (
                            <p className="mt-0.5 truncate text-[11px] text-gray-400">
                              {file.source}: {file.linkedItem}
                            </p>
                          )}
                        </td>
                        <td className="px-3 py-3 text-xs font-medium text-gray-700">
                          {formatSize(file.size)}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex justify-end">
                            <FileActions file={file} />
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {!isLoading && !isError && (pagination.total > 0 || totalFilesCount > 0) && (
          <div className="flex flex-col gap-3 border-t border-gray-100 bg-gray-50/50 px-4 py-3 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                Page {pagination.page} of {pagination.pages} ({pagination.total} matching · Total storage: {formatSize(totalSize)})
              </span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value))
                  setPage(1)
                }}
                aria-label="Files per page"
                className="h-8 rounded-md border border-gray-200 bg-white px-2 text-xs text-gray-700 outline-none focus:border-emerald-400"
              >
                <option value={24}>24 / page</option>
                <option value={48}>48 / page</option>
                <option value={96}>96 / page</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1 || isFetching}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-8 rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-45"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.pages || isFetching}
                onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                className="h-8 rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-45"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
          <ShieldCheck size={18} />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-800">Storage management</p>
          <p className="mt-1 text-xs leading-5 text-gray-500">
            Manage your uploaded media and monitor the status of your configured
            backup destinations from this page. Deleting a file permanently
            removes the stored object and may affect links that reference it.
          </p>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) deleteMutation.mutate(confirmDelete.path)
        }}
        title="Delete file?"
        message={`Are you sure you want to permanently delete "${confirmDelete?.name}"? Any links referencing this file may stop working.`}
        confirmText="Delete file"
        isDestructive
        isLoading={deleteMutation.isPending}
      />

      <ConfirmModal
        isOpen={confirmBulkDelete}
        onClose={() => setConfirmBulkDelete(false)}
        onConfirm={() => bulkDeleteMutation.mutate(selectedPaths)}
        title={`Delete ${selectedPaths.length} selected file${selectedPaths.length === 1 ? '' : 's'}?`}
        message="This permanently removes the selected objects from MinIO storage. Any product or profile links pointing to them will break."
        confirmText="Delete selected"
        isDestructive
        isLoading={bulkDeleteMutation.isPending}
      />

      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <h3 className="text-base font-semibold text-gray-900">Upload to MinIO</h3>
                <p className="text-xs text-gray-500">Add one or more files directly into cloud storage</p>
              </div>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitUpload} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Target folder
                </label>
                <select
                  value={uploadFolder}
                  onChange={(e) => setUploadFolder(e.target.value)}
                  className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-emerald-400"
                >
                  <option value="general">general</option>
                  <option value="products">products</option>
                  <option value="avatars">avatars</option>
                  <option value="resources">resources</option>
                  <option value="banners">banners</option>
                  <option value="receipts">receipts</option>
                  <option value="certs">certs</option>
                  <option value="__custom__">Custom folder...</option>
                </select>
                {uploadFolder === '__custom__' && (
                  <input
                    type="text"
                    value={customUploadFolder}
                    onChange={(e) => setCustomUploadFolder(e.target.value)}
                    placeholder="e.g. campaigns/2026"
                    className="mt-2 h-10 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-700 outline-none focus:border-emerald-400"
                  />
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Assign business / uploader (optional)
                </label>
                <select
                  value={uploadTenantId}
                  onChange={(e) => setUploadTenantId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-emerald-400"
                >
                  <option value="">Platform / Admin upload</option>
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.businessName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Files
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50/70 px-4 py-6 text-center transition hover:border-emerald-300 hover:bg-emerald-50/30">
                  <Upload size={22} className="mb-2 text-emerald-600" />
                  <span className="text-sm font-medium text-gray-700">
                    Click to select files
                  </span>
                  <span className="mt-0.5 text-xs text-gray-400">
                    Images are automatically optimized; documents are preserved as-is
                  </span>
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const list = Array.from(e.target.files || [])
                      if (list.length > 0) {
                        setUploadFiles((prev) => [...prev, ...list])
                      }
                      e.target.value = ''
                    }}
                  />
                </label>
                {uploadFiles.length > 0 && (
                  <div className="mt-3 max-h-36 space-y-1.5 overflow-y-auto">
                    {uploadFiles.map((f, idx) => (
                      <div
                        key={`${f.name}-${idx}`}
                        className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-3 py-1.5 text-xs"
                      >
                        <span className="truncate font-medium text-gray-700">
                          {f.name} ({formatSize(f.size)})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setUploadFiles((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="ml-2 text-gray-400 hover:text-red-500"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="h-9 rounded-lg border border-gray-200 px-4 text-xs font-medium text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadMutation.isPending || uploadFiles.length === 0}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {uploadMutation.isPending && <ButtonLoader size={13} />}
                  Upload {uploadFiles.length > 0 ? `(${uploadFiles.length})` : ''}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <h3 className="text-base font-semibold text-gray-900">Rename or move file</h3>
                <p className="truncate text-xs text-gray-500">{editFile.path}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditFile(null)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                updateMutation.mutate({
                  path: editFile.path,
                  newName: editName,
                  newFolder: editFolder,
                  tenantId: editTenantId,
                })
              }}
              className="space-y-4 p-5"
            >
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  Assigned Provider / Business
                </label>
                <select
                  value={editTenantId}
                  onChange={(e) => setEditTenantId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none focus:border-emerald-400"
                >
                  <option value="">Unassigned / Platform</option>
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.businessName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  File name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-800 outline-none focus:border-emerald-400"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-700">
                  MinIO folder
                </label>
                <input
                  type="text"
                  value={editFolder}
                  onChange={(e) => setEditFolder(e.target.value)}
                  placeholder="general"
                  className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-800 outline-none focus:border-emerald-400"
                />
                <p className="mt-1 text-[11px] text-gray-400">
                  Linked product, provider, and user URLs will update automatically.
                </p>
              </div>
              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setEditFile(null)}
                  className="h-9 rounded-lg border border-gray-200 px-4 text-xs font-medium text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {updateMutation.isPending && <ButtonLoader size={13} />}
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div className="min-w-0 pr-4">
                <h3 className="truncate text-base font-semibold text-gray-900">{previewFile.name}</h3>
                <p className="truncate text-xs text-gray-500">{previewFile.path}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex max-h-[420px] items-center justify-center bg-gray-950/95 p-4">
              {previewFile.type === 'IMAGE' && previewFile.url ? (
                <img
                  src={previewFile.url}
                  alt={previewFile.name}
                  className="max-h-[380px] rounded-lg object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 py-12 text-gray-300">
                  <FileIcon file={previewFile} />
                  <p className="text-xs">Preview not available for this document type</p>
                </div>
              )}
            </div>

            <div className="grid gap-3 border-t border-gray-100 bg-gray-50/60 p-5 text-xs sm:grid-cols-2">
              <div>
                <span className="text-gray-400">Uploader / Business</span>
                <p className="mt-0.5 font-medium text-gray-800">
                  {previewFile.businessName || previewFile.ownerName || 'Unassigned'}
                </p>
              </div>
              <div>
                <span className="text-gray-400">Source & Linked Item</span>
                <p className="mt-0.5 font-medium text-gray-800">
                  {previewFile.source || 'minio'}
                  {previewFile.linkedItem ? ` • ${previewFile.linkedItem}` : ''}
                </p>
              </div>
              <div>
                <span className="text-gray-400">Size</span>
                <p className="mt-0.5 font-medium text-gray-800">{formatSize(previewFile.size)}</p>
              </div>
              <div>
                <span className="text-gray-400">Last Modified</span>
                <p className="mt-0.5 font-medium text-gray-800">
                  {formatDate(previewFile.lastModified || undefined)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyUrl(previewFile.url)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-xs font-medium text-gray-700 hover:bg-gray-50"
                >
                  {copiedUrl ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  {copiedUrl ? 'Copied' : 'Copy URL'}
                </button>
                {previewFile.url && (
                  <a
                    href={previewFile.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-xs font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <ExternalLink size={14} />
                    Open in tab
                  </a>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = previewFile
                    setPreviewFile(null)
                    openEditModal(target)
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-xs font-medium text-gray-700 hover:bg-gray-50"
                >
                  <Pencil size={14} />
                  Rename / Move
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = previewFile
                    setPreviewFile(null)
                    setConfirmDelete(target)
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-700"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
