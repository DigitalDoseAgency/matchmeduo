import React, { useState, useEffect } from 'react'
import { 
    LuUpload, 
    LuPlus, 
    LuX, 
    LuSearch, 
    LuChevronDown,
    LuWifi,
    LuCoffee,
    LuUtensils,
    LuGamepad,
    LuCar,
    LuDumbbell,
    LuWaves,
    LuWashingMachine,
    LuFlower,
    LuSparkles,
    LuClock,
    LuChevronUp,
    LuTrash2
} from 'react-icons/lu'
import axios from 'axios'
import { API_PATHS } from '@utils/config'
import useAdminStore from '@stores/admin-store'
import toast from 'react-hot-toast'
import { useSearchParams, useNavigate } from 'react-router'

const AMENITY_MAP = {
    'Free High Speed WiFi': LuWifi,
    'Coffee maker': LuCoffee,
    '4 Restaurants & 2 bars': LuUtensils,
    'Gaming Lounge': LuGamepad,
    'Valet Parking': LuCar,
    'Fitness Center': LuDumbbell,
    'Indoor Pool': LuWaves,
    'Laundry Service': LuWashingMachine,
    'Parking': LuCar,
    'Gym': LuDumbbell,
    'Spa': LuFlower
}

const ListingForm = () => {
    const { accessToken } = useAdminStore()
    const [searchParams] = useSearchParams()
    const editId = searchParams.get('edit')
    const navigate = useNavigate()

    // ── Partner selection ─────────────────────────────────────────────────────
    const [partners, setPartners] = useState([])
    const [partnersLoading, setPartnersLoading] = useState(true)
    const [selectedPartner, setSelectedPartner] = useState(null)
    const [partnerDropdownOpen, setPartnerDropdownOpen] = useState(false)
    const [partnerSearch, setPartnerSearch] = useState('')

    // ── Category ──────────────────────────────────────────────────────────────
    const [category, setCategory] = useState('')

    // ── Basic Details & Media States ──────────────────────────────────────────
    const [country, setCountry] = useState('')
    const [city, setCity] = useState('')
    const [rating, setRating] = useState('')
    const [price, setPrice] = useState('')
    const [offerPrice, setOfferPrice] = useState('')
    const [duration, setDuration] = useState('')
    const [overview, setOverview] = useState('')

    const [listingImage, setListingImage] = useState(null)
    const [listingImagePreview, setListingImagePreview] = useState('')
    const [gallery, setGallery] = useState([])
    const [galleryPreviews, setGalleryPreviews] = useState([])

    const [submitLoading, setSubmitLoading] = useState(false)

    // ── Submit Handler ───────────────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!selectedPartner) {
            toast.error('Please select a partner')
            return
        }
        if (!category) {
            toast.error('Please select a category')
            return
        }
        if (!country.trim() || !city.trim() || !price.trim() || !duration.trim() || !overview.trim()) {
            toast.error('Please fill in all common basic details (Country, City, Price, Duration, Overview)')
            return
        }
        if (!listingImage && !listingImagePreview) {
            toast.error('Please upload a primary listing image')
            return
        }

        const parsedPrice = Number(price)
        const parsedOfferPrice = offerPrice ? Number(offerPrice) : undefined
        if (parsedOfferPrice !== undefined && parsedOfferPrice > parsedPrice) {
            toast.error('Offer price must be less than or equal to the normal price')
            return
        }

        setSubmitLoading(true)

        try {
            const formData = new FormData()
            formData.append('partnerId', selectedPartner._id)
            formData.append('category', category)
            formData.append('country', country)
            formData.append('city', city)
            if (rating) formData.append('rating', rating)
            formData.append('price', price)
            if (offerPrice) formData.append('offerPrice', offerPrice)
            formData.append('duration', duration)
            formData.append('overview', overview)

            if (listingImage) {
                formData.append('listingImage', listingImage)
            }
            gallery.forEach((file) => {
                formData.append('gallery', file)
            })

            if (category === 'travel') {
                formData.append('travelDetails', JSON.stringify({
                    itinerary: itineraryDays,
                    inclusions,
                    exclusions
                }))
            } else if (category === 'hotel') {
                formData.append('hotelDetails', JSON.stringify({
                    amenities,
                    rooms: rooms.map(r => ({
                        type: r.type,
                        price: r.price,
                        capacity: r.capacity,
                        description: r.description,
                        image: r.image // Base64 string from frontend
                    }))
                }))
            } else if (category === 'restaurant') {
                formData.append('restaurantDetails', JSON.stringify({
                    openingHours: openingHours.map(g => ({
                        days: g.days,
                        slots: g.slots.map(s => ({
                            open: s.open,
                            close: s.close
                        }))
                    })),
                    menuHighlights: menuCategories.map(c => ({
                        name: c.name,
                        items: c.items.map(item => ({
                            name: item.name,
                            price: item.price
                        }))
                    }))
                }))
            } else if (category === 'activity') {
                formData.append('activityDetails', JSON.stringify({
                    itinerary: itineraryDays
                }))
            }

            let response
            if (editId) {
                response = await axios.patch(API_PATHS.LISTING.UPDATE(editId), formData, {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'multipart/form-data'
                    }
                })
            } else {
                response = await axios.post(API_PATHS.LISTING.CREATE, formData, {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'multipart/form-data'
                    }
                })
            }

            if (response.data.success) {
                toast.success(editId ? 'Listing updated successfully!' : 'Listing saved successfully!')
                if (editId) {
                    navigate('/admin/b2b')
                } else {
                    // Reset form states
                    setCategory('')
                    setSelectedPartner(null)
                    setCountry('')
                    setCity('')
                    setRating('')
                    setPrice('')
                    setOfferPrice('')
                    setDuration('')
                    setOverview('')
                    setListingImage(null)
                    setListingImagePreview('')
                    setGallery([])
                    setGalleryPreviews([])
                }
            }
        } catch (error) {
            console.error('Failed to save listing', error)
            toast.error(error.response?.data?.message || 'Failed to save listing')
        } finally {
            setSubmitLoading(false)
        }
    }

    useEffect(() => {
        const fetchPartners = async () => {
            try {
                setPartnersLoading(true)
                const res = await axios.get(API_PATHS.PARTNER.GET_ALL, {
                    headers: { Authorization: `Bearer ${accessToken}` },
                })
                setPartners(res.data.data)
            } catch (err) {
                console.error('Failed to fetch partners', err)
            } finally {
                setPartnersLoading(false)
            }
        }
        fetchPartners()
    }, [accessToken])

    useEffect(() => {
        if (!editId || !accessToken) return

        const fetchListingDetails = async () => {
            try {
                const res = await axios.get(API_PATHS.LISTING.GET_BY_ID(editId), {
                    headers: { Authorization: `Bearer ${accessToken}` }
                })
                
                if (res.data.success && res.data.data) {
                    const listing = res.data.data
                    
                    // Prefill Partner & Category
                    if (listing.partnerId) {
                        setSelectedPartner(listing.partnerId)
                    }
                    setCategory(listing.category || '')
                    
                    // Prefill Basic details
                    setCountry(listing.country || '')
                    setCity(listing.city || '')
                    setRating(listing.rating !== undefined ? String(listing.rating) : '')
                    setPrice(listing.price !== undefined ? String(listing.price) : '')
                    setOfferPrice(listing.offerPrice !== undefined ? String(listing.offerPrice) : '')
                    setDuration(listing.duration || '')
                    setOverview(listing.overview || '')
                    
                    // Prefill Media (we only preview existing, new uploads go to listingImage)
                    setListingImagePreview(listing.listingImage || '')
                    setGalleryPreviews(listing.gallery || [])
                    
                    // Prefill Category specific details
                    if (listing.category === 'travel' && listing.travelDetails) {
                        if (listing.travelDetails.itinerary) {
                            setItineraryDays(listing.travelDetails.itinerary)
                        }
                        setInclusions(listing.travelDetails.inclusions || [])
                        setExclusions(listing.travelDetails.exclusions || [])
                    } else if (listing.category === 'hotel' && listing.hotelDetails) {
                        setAmenities(listing.hotelDetails.amenities || [])
                        if (listing.hotelDetails.rooms) {
                            setRooms(listing.hotelDetails.rooms.map((r, idx) => ({
                                id: idx + 1,
                                type: r.type || '',
                                price: r.price !== undefined ? String(r.price) : '',
                                capacity: r.capacity !== undefined ? String(r.capacity) : '',
                                description: r.description || '',
                                image: r.image || ''
                            })))
                        }
                    } else if (listing.category === 'restaurant' && listing.restaurantDetails) {
                        if (listing.restaurantDetails.openingHours) {
                            setOpeningHours(listing.restaurantDetails.openingHours.map((oh, idx) => ({
                                id: oh._id || idx + 1,
                                days: oh.days || '',
                                slots: (oh.slots || []).map(s => ({
                                    open: s.open || '',
                                    close: s.close || ''
                                }))
                            })))
                        }
                        if (listing.restaurantDetails.menuHighlights) {
                            setMenuCategories(listing.restaurantDetails.menuHighlights.map((mh, idx) => ({
                                id: mh._id || idx + 1,
                                name: mh.name || '',
                                isOpen: true,
                                items: (mh.items || []).map((item, itemIdx) => ({
                                    id: item._id || itemIdx + 1,
                                    name: item.name || '',
                                    price: item.price !== undefined ? String(item.price) : ''
                                }))
                            })))
                        }
                    } else if (listing.category === 'activity' && listing.activityDetails) {
                        if (listing.activityDetails.itinerary) {
                            setItineraryDays(listing.activityDetails.itinerary)
                        }
                    }
                }
            } catch (err) {
                console.error('Failed to fetch listing details', err)
                toast.error('Failed to load listing details')
            }
        }
        fetchListingDetails()
    }, [editId, accessToken])

    const filteredPartners = partners.filter(p =>
        p.name.toLowerCase().includes(partnerSearch.toLowerCase()) ||
        (p.partnerId || '').toLowerCase().includes(partnerSearch.toLowerCase())
    )

    // ── Travel / Activity: Daily Itinerary ───────────────────────────────────
    const [itineraryDays, setItineraryDays] = useState([{ id: 1, title: '', description: '' }])

    const addDay = () => {
        setItineraryDays(prev => [...prev, { id: prev.length + 1, title: '', description: '' }])
    }

    const removeDay = (id) => {
        setItineraryDays(prev => prev.filter(d => d.id !== id))
    }

    const updateDay = (id, field, value) => {
        setItineraryDays(prev => prev.map(d => d.id === id ? { ...d, [field]: value } : d))
    }

    // ── Activity: What's Included per day ─────────────────────────────────────
    const addActivityInclusion = (dayId) => {
        setItineraryDays(prev => prev.map(d =>
            d.id === dayId
                ? { ...d, whatsIncluded: [...(d.whatsIncluded || []), ''] }
                : d
        ))
    }

    const updateActivityInclusion = (dayId, index, value) => {
        setItineraryDays(prev => prev.map(d =>
            d.id === dayId
                ? { ...d, whatsIncluded: (d.whatsIncluded || []).map((item, i) => i === index ? value : item) }
                : d
        ))
    }

    const removeActivityInclusion = (dayId, index) => {
        setItineraryDays(prev => prev.map(d =>
            d.id === dayId
                ? { ...d, whatsIncluded: (d.whatsIncluded || []).filter((_, i) => i !== index) }
                : d
        ))
    }

    // ── Travel: Inclusions & Exclusions ──────────────────────────────────────
    const [inclusions, setInclusions] = useState(['Round-trip flights from major US cities'])
    const [exclusions, setExclusions] = useState(['Lunches and dinners not mentioned'])
    const [newInclusion, setNewInclusion] = useState('')
    const [newExclusion, setNewExclusion] = useState('')

    const addInclusion = () => {
        if (newInclusion.trim()) { setInclusions(prev => [...prev, newInclusion.trim()]); setNewInclusion('') }
    }

    const addExclusion = () => {
        if (newExclusion.trim()) { setExclusions(prev => [...prev, newExclusion.trim()]); setNewExclusion('') }
    }

    // ── Hotel: Amenities ──────────────────────────────────────────────────────
    const [amenities, setAmenities] = useState([
        'Free High Speed WiFi',
        'Coffee maker',
        '4 Restaurants & 2 bars',
        'Gaming Lounge',
        'Valet Parking',
        'Fitness Center',
        'Indoor Pool',
        'Laundry Service',
        'Parking',
        'Gym',
        'Spa'
    ])
    const [isAmenitiesModalOpen, setIsAmenitiesModalOpen] = useState(false)
    const [customAmenity, setCustomAmenity] = useState('')

    // ── Hotel: Room Details ───────────────────────────────────────────────────
    const [rooms, setRooms] = useState([{ id: 1, type: '', price: '', capacity: '', description: '', image: '' }])

    const addRoom = () => {
        setRooms(prev => [...prev, { id: prev.length + 1, type: '', price: '', capacity: '', description: '', image: '' }])
    }

    const removeRoom = (id) => {
        setRooms(prev => prev.filter(r => r.id !== id))
    }

    const updateRoom = (id, field, value) => {
        setRooms(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r))
    }

    // ── Restaurant: Opening Hours ─────────────────────────────────────────────
    const [openingHours, setOpeningHours] = useState([
        {
            id: 1,
            days: 'Monday - Friday',
            slots: [
                { open: '12 : 00', close: '12 : 00' },
                { open: '18 : 00', close: '22 : 00' }
            ]
        },
        {
            id: 2,
            days: 'Saturday - Sunday',
            slots: [
                { open: '12 : 00', close: '22 : 00' }
            ]
        }
    ])

    const addOpeningHourGroup = () => {
        setOpeningHours(prev => [
            ...prev,
            {
                id: Date.now(),
                days: '',
                slots: [{ open: '', close: '' }]
            }
        ])
    }

    const removeOpeningHourGroup = (id) => {
        setOpeningHours(prev => prev.filter(g => g.id !== id))
    }

    const updateOpeningHourDays = (id, days) => {
        setOpeningHours(prev => prev.map(g => g.id === id ? { ...g, days } : g))
    }

    const addSlotToGroup = (groupId) => {
        setOpeningHours(prev => prev.map(g => 
            g.id === groupId 
                ? { ...g, slots: [...g.slots, { open: '', close: '' }] }
                : g
        ))
    }

    const removeSlotFromGroup = (groupId, slotIndex) => {
        setOpeningHours(prev => prev.map(g => 
            g.id === groupId 
                ? { ...g, slots: g.slots.filter((_, idx) => idx !== slotIndex) }
                : g
        ))
    }

    const updateSlotInGroup = (groupId, slotIndex, field, value) => {
        setOpeningHours(prev => prev.map(g => 
            g.id === groupId 
                ? { ...g, slots: g.slots.map((s, idx) => idx === slotIndex ? { ...s, [field]: value } : s) }
                : g
        ))
    }

    // ── Restaurant: Menu Highlights ───────────────────────────────────────────
    const [menuCategories, setMenuCategories] = useState([
        {
            id: 1,
            name: 'Category 1',
            isOpen: true,
            items: [
                { id: 1, name: '', price: '0' }
            ]
        }
    ])

    const addMenuCategory = () => {
        setMenuCategories(prev => [
            ...prev,
            {
                id: Date.now(),
                name: `Category ${prev.length + 1}`,
                isOpen: true,
                items: []
            }
        ])
    }

    const removeMenuCategory = (id) => {
        setMenuCategories(prev => prev.filter(c => c.id !== id))
    }

    const updateCategoryName = (id, name) => {
        setMenuCategories(prev => prev.map(c => c.id === id ? { ...c, name } : c))
    }

    const toggleCategoryOpen = (id) => {
        setMenuCategories(prev => prev.map(c => c.id === id ? { ...c, isOpen: !c.isOpen } : c))
    }

    const addDishToCategory = (categoryId) => {
        setMenuCategories(prev => prev.map(c => 
            c.id === categoryId 
                ? { ...c, items: [...c.items, { id: Date.now(), name: '', price: '0' }] }
                : c
        ))
    }

    const removeDishFromCategory = (categoryId, dishId) => {
        setMenuCategories(prev => prev.map(c => 
            c.id === categoryId 
                ? { ...c, items: c.items.filter(item => item.id !== dishId) }
                : c
        ))
    }

    const updateDishInfo = (categoryId, dishId, field, value) => {
        setMenuCategories(prev => prev.map(c => 
            c.id === categoryId 
                ? { 
                    ...c, 
                    items: c.items.map(item => item.id === dishId ? { ...item, [field]: value } : item) 
                  }
                : c
        ))
    }

    return (
        <div className="min-h-screen bg-base-200 p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-base-content">
                    {editId ? 'Edit listing' : 'Create new listing'}
                </h1>
                <p className="text-sm text-neutral mt-1">
                    {editId 
                        ? 'Update B2B listing details, pricing, and category-specific options.' 
                        : 'Add a new B2B listing with category-specific fields and partner details.'}
                </p>
            </div>

            <div className="flex flex-col gap-5">

                {/* Listing Details */}
                <div className="bg-base-100 rounded-box p-5 shadow-sm">
                    <h2 className="font-semibold text-base-content mb-4">Listing details</h2>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                        {/* Partner Selection */}
                        <div className="relative">
                            <label className="block text-sm font-medium text-base-content mb-2">
                                Partner <span className="text-error">*</span>
                            </label>

                            {/* Trigger button */}
                            <button
                                type="button"
                                onClick={() => setPartnerDropdownOpen(prev => !prev)}
                                className="w-full flex items-center justify-between px-3 py-2.5 border border-base-300 rounded-lg bg-base-100 text-sm hover:border-primary transition-colors"
                            >
                                {selectedPartner ? (
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-teal-100 text-teal-800 flex-shrink-0">
                                            {selectedPartner.partnerId}
                                        </span>
                                        <span className="text-base-content font-medium truncate">{selectedPartner.name}</span>
                                    </div>
                                ) : (
                                    <span className="text-base-content/40">
                                        {partnersLoading ? 'Loading…' : 'Select a partner'}
                                    </span>
                                )}
                                <LuChevronDown
                                    size={16}
                                    className={`text-base-content/50 transition-transform duration-200 flex-shrink-0 ${partnerDropdownOpen ? 'rotate-180' : ''}`}
                                />
                            </button>

                            {/* Dropdown panel */}
                            {partnerDropdownOpen && (
                                <div className="absolute z-30 mt-1 w-full bg-base-100 border border-base-300 rounded-lg shadow-lg overflow-hidden">
                                    {/* Search */}
                                    <div className="flex items-center gap-2 px-3 py-2 border-b border-base-200">
                                        <LuSearch size={14} className="text-base-content/40 flex-shrink-0" />
                                        <input
                                            type="text"
                                            autoFocus
                                            placeholder="Search by name or ID…"
                                            value={partnerSearch}
                                            onChange={e => setPartnerSearch(e.target.value)}
                                            className="flex-1 text-sm outline-none bg-transparent"
                                        />
                                        {partnerSearch && (
                                            <button type="button" onClick={() => setPartnerSearch('')} className="text-base-content/40 hover:text-base-content">
                                                <LuX size={13} />
                                            </button>
                                        )}
                                    </div>

                                    {/* Options list */}
                                    <div className="max-h-52 overflow-y-auto">
                                        {partnersLoading ? (
                                            <p className="text-xs text-center py-4 text-base-content/40">Loading…</p>
                                        ) : filteredPartners.length === 0 ? (
                                            <p className="text-xs text-center py-4 text-base-content/40">No partners found</p>
                                        ) : (
                                            filteredPartners.map(p => (
                                                <button
                                                    key={p._id}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedPartner(p)
                                                        setPartnerDropdownOpen(false)
                                                        setPartnerSearch('')
                                                    }}
                                                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-left text-sm hover:bg-base-200 transition-colors ${selectedPartner?._id === p._id ? 'bg-teal-50' : ''}`}
                                                >
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-teal-100 text-teal-800 flex-shrink-0">
                                                        {p.partnerId || '—'}
                                                    </span>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-medium text-base-content truncate">{p.name}</p>
                                                        <p className="text-xs text-base-content/50 truncate">{p.email}</p>
                                                    </div>
                                                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium flex-shrink-0 ${p.status === 'Verified' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                        {p.status}
                                                    </span>
                                                </button>
                                            ))
                                        )}
                                    </div>

                                    {/* Clear selection */}
                                    {selectedPartner && (
                                        <div className="border-t border-base-200 px-3 py-1.5">
                                            <button
                                                type="button"
                                                onClick={() => { setSelectedPartner(null); setPartnerDropdownOpen(false) }}
                                                className="text-xs text-error hover:underline"
                                            >
                                                Clear selection
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block text-sm font-medium text-base-content mb-2">Category</label>
                            <select
                                className="select select-bordered w-full bg-base-100"
                                value={category}
                                onChange={e => setCategory(e.target.value)}
                            >
                                <option value="" hidden>Select category</option>
                                <option value="travel">Travel</option>
                                <option value="hotel">Hotel</option>
                                <option value="restaurant">Restaurant</option>
                                <option value="activity">Activity</option>
                            </select>
                        </div>
                    </div>


                    <div>
                        <label className="block text-sm font-medium text-base-content mb-2">Listing Image</label>
                        {listingImagePreview ? (
                            <div className="relative border border-base-300 rounded-box overflow-hidden h-52 bg-base-200 group">
                                <img src={listingImagePreview} alt="Listing preview" className="w-full h-full object-cover" />
                                <button
                                    type="button"
                                    onClick={() => {
                                        setListingImage(null)
                                        setListingImagePreview('')
                                    }}
                                    className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-2 hover:bg-error transition-colors"
                                >
                                    <LuX size={16} />
                                </button>
                            </div>
                        ) : (
                            <label className="border-2 border-dashed border-base-300 rounded-box bg-base-200 h-52 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors">
                                <LuUpload size={32} strokeWidth={1.5} className="text-neutral" />
                                <span className="text-xs text-neutral mt-2">Click to select primary image</span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={e => {
                                        const file = e.target.files[0]
                                        if (file) {
                                            setListingImage(file)
                                            setListingImagePreview(URL.createObjectURL(file))
                                        }
                                    }}
                                />
                            </label>
                        )}
                        <div className="flex flex-col items-center gap-2 mt-3">
                            <p className="text-xs text-neutral">Recommended size: 200 x 200px. ICO or PNG</p>
                        </div>
                    </div>
                </div>

                {/* Basic Details */}
                <div className="bg-base-100 rounded-box p-5 shadow-sm">
                    <h2 className="font-semibold text-base-content mb-4">Basic details</h2>
                    <div className="grid grid-cols-3 gap-3 mb-3">
                        <div>
                            <label className="block text-xs text-base-content mb-1">Country</label>
                            <input 
                                type="text" 
                                placeholder="Indonesia" 
                                value={country}
                                onChange={e => setCountry(e.target.value)}
                                className="input input-bordered input-sm w-full bg-base-100" 
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-base-content mb-1">City</label>
                            <input 
                                type="text" 
                                placeholder="Bali" 
                                value={city}
                                onChange={e => setCity(e.target.value)}
                                className="input input-bordered input-sm w-full bg-base-100" 
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-base-content mb-1">Rating</label>
                            <input 
                                type="text" 
                                placeholder="4.8" 
                                value={rating}
                                onChange={e => setRating(e.target.value)}
                                className="input input-bordered input-sm w-full bg-base-100" 
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        <div>
                            <label className="block text-xs text-base-content mb-1">Price per person (in Rs)</label>
                            <input 
                                type="number" 
                                placeholder="e.g. 25000" 
                                value={price}
                                onChange={e => setPrice(e.target.value)}
                                className="input input-bordered input-sm w-full bg-base-100" 
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-base-content mb-1">Offer Price per person</label>
                            <input 
                                type="number" 
                                placeholder="e.g. 19999" 
                                value={offerPrice}
                                onChange={e => setOfferPrice(e.target.value)}
                                className="input input-bordered input-sm w-full bg-base-100" 
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-base-content mb-1">Duration</label>
                            <input 
                                type="text" 
                                placeholder="3N/4D" 
                                value={duration}
                                onChange={e => setDuration(e.target.value)}
                                className="input input-bordered input-sm w-full bg-base-100" 
                            />
                        </div>
                    </div>
                </div>

                {/* Overview */}
                <div className="bg-base-100 rounded-box p-5 shadow-sm">
                    <h2 className="font-semibold text-base-content mb-4">Overview</h2>
                    <textarea
                        className="textarea textarea-bordered w-full bg-base-100 resize-none h-24"
                        placeholder="Write some overview  here...."
                        value={overview}
                        onChange={e => setOverview(e.target.value)}
                    />
                </div>

                {/* ── TRAVEL: Daily Itinerary + Inclusions + Exclusions ─────────── */}
                {category === 'travel' && (
                    <>
                        {/* Daily Itinerary */}
                        <div className="bg-base-100 rounded-box p-5 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="font-semibold text-base-content">Daily Itinerary</h2>
                                <button onClick={addDay} className="btn btn-primary btn-sm px-4">Add new day</button>
                            </div>
                            <div className="flex flex-col gap-3">
                                {itineraryDays.map(day => (
                                    <div key={day.id} className="border border-base-300 rounded-box p-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <p className="font-medium text-sm text-base-content">Day {day.id}</p>
                                            {itineraryDays.length > 1 && (
                                                <button onClick={() => removeDay(day.id)} className="text-neutral hover:text-error">
                                                    <LuX size={14} />
                                                </button>
                                            )}
                                        </div>
                                        <div className="mb-3">
                                            <label className="block text-xs text-base-content mb-1">Day Title</label>
                                            <input
                                                type="text"
                                                placeholder="Enter title of day"
                                                value={day.title}
                                                onChange={e => updateDay(day.id, 'title', e.target.value)}
                                                className="input input-bordered input-sm w-full bg-base-100"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-base-content mb-1">Description</label>
                                            <input
                                                type="text"
                                                placeholder="Enter description"
                                                value={day.description}
                                                onChange={e => updateDay(day.id, 'description', e.target.value)}
                                                className="input input-bordered input-sm w-full bg-base-100"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Inclusions & Exclusions */}
                        <div className="grid grid-cols-2 gap-5">
                            {/* Inclusions */}
                            <div className="bg-base-100 rounded-box p-5 shadow-sm">
                                <div className="flex items-center justify-between mb-3">
                                    <h2 className="font-semibold text-base-content">Inclusions</h2>
                                    <button onClick={addInclusion} className="btn btn-ghost btn-xs btn-square border border-base-300">
                                        <LuPlus size={14} />
                                    </button>
                                </div>
                                <div className="flex flex-col gap-2">
                                    {inclusions.map((item, i) => (
                                        <div key={i} className="flex items-center gap-2 border border-base-300 rounded-field px-3 py-1.5">
                                            <span className="w-2 h-2 rounded-full bg-success flex-shrink-0" />
                                            <span className="text-sm flex-1 text-base-content">{item}</span>
                                            <button onClick={() => setInclusions(prev => prev.filter((_, idx) => idx !== i))} className="text-neutral hover:text-error">
                                                <LuX size={14} />
                                            </button>
                                        </div>
                                    ))}
                                    <div className="flex items-center gap-2 border border-base-300 rounded-field px-3 py-1.5">
                                        <span className="w-2 h-2 rounded-full bg-success flex-shrink-0" />
                                        <input
                                            type="text"
                                            value={newInclusion}
                                            onChange={e => setNewInclusion(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && addInclusion()}
                                            placeholder="Add inclusion..."
                                            className="text-sm flex-1 outline-none bg-transparent"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Exclusions */}
                            <div className="bg-base-100 rounded-box p-5 shadow-sm">
                                <div className="flex items-center justify-between mb-3">
                                    <h2 className="font-semibold text-base-content">Exclusions</h2>
                                    <button onClick={addExclusion} className="btn btn-ghost btn-xs btn-square border border-base-300">
                                        <LuPlus size={14} />
                                    </button>
                                </div>
                                <div className="flex flex-col gap-2">
                                    {exclusions.map((item, i) => (
                                        <div key={i} className="flex items-center gap-2 border border-base-300 rounded-field px-3 py-1.5">
                                            <span className="w-2 h-2 rounded-full bg-error flex-shrink-0" />
                                            <span className="text-sm flex-1 text-base-content">{item}</span>
                                            <button onClick={() => setExclusions(prev => prev.filter((_, idx) => idx !== i))} className="text-neutral hover:text-error">
                                                <LuX size={14} />
                                            </button>
                                        </div>
                                    ))}
                                    <div className="flex items-center gap-2 border border-base-300 rounded-field px-3 py-1.5">
                                        <span className="w-2 h-2 rounded-full bg-error flex-shrink-0" />
                                        <input
                                            type="text"
                                            value={newExclusion}
                                            onChange={e => setNewExclusion(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && addExclusion()}
                                            placeholder="Add exclusion..."
                                            className="text-sm flex-1 outline-none bg-transparent"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* ── HOTEL: Amenities + Room Details ───────────────────────────── */}
                {category === 'hotel' && (
                    <>
                        {/* Amenities */}
                        <div className="bg-base-100 rounded-box p-5 shadow-sm">
                            <div className="flex items-center justify-between mb-5">
                                <h2 className="text-xl font-bold text-[#1e293b]">Amenities</h2>
                                <button 
                                    type="button"
                                    onClick={() => setIsAmenitiesModalOpen(true)} 
                                    className="bg-[#236b72] hover:bg-[#1b5257] text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors shadow-sm"
                                >
                                    Select amenities
                                </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                {amenities.map((item, i) => {
                                    const Icon = AMENITY_MAP[item] || LuSparkles;
                                    return (
                                        <div key={i} className="flex items-center gap-3 bg-[#eef6f6] text-[#236b72] rounded-lg px-4 py-3 relative group">
                                            <Icon size={18} className="text-[#236b72]" />
                                            <span className="text-[13px] font-semibold text-[#236b72] truncate">{item}</span>
                                            <button 
                                                type="button"
                                                onClick={() => setAmenities(prev => prev.filter((_, idx) => idx !== i))}
                                                className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity bg-red-100 text-red-700 hover:bg-red-200 rounded-full p-0.5"
                                                title="Remove amenity"
                                            >
                                                <LuX size={10} />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Room Details */}
                        <div className="bg-base-100 rounded-box p-5 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="font-semibold text-base-content">Room Details</h2>
                                <button onClick={addRoom} className="btn btn-primary btn-sm px-4">Add room</button>
                            </div>
                            <div className="flex flex-col gap-3">
                                {rooms.map(room => (
                                    <div key={room.id} className="border border-base-300 rounded-box p-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <p className="font-medium text-sm text-base-content">Room {room.id}</p>
                                            {rooms.length > 1 && (
                                                <button onClick={() => removeRoom(room.id)} className="text-neutral hover:text-error">
                                                    <LuX size={14} />
                                                </button>
                                            )}
                                        </div>
                                        <div className="flex flex-col md:flex-row gap-4">
                                            {/* Room Image Upload */}
                                            <div className="w-full md:w-32 flex-shrink-0">
                                                <label className="block text-xs text-base-content mb-1">Room Image</label>
                                                {room.image ? (
                                                    <div className="relative border border-base-300 rounded-lg overflow-hidden h-24 bg-base-200 group">
                                                        <img src={room.image} alt="Room preview" className="w-full h-full object-cover" />
                                                        <button
                                                            type="button"
                                                            onClick={() => updateRoom(room.id, 'image', '')}
                                                            className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 hover:bg-error transition-colors"
                                                        >
                                                            <LuX size={12} />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <label className="border border-dashed border-base-300 rounded-lg bg-base-200 h-24 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors">
                                                        <LuUpload size={18} className="text-neutral" />
                                                        <span className="text-[10px] text-neutral mt-1">Upload image</span>
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            className="hidden"
                                                            onChange={e => {
                                                                const file = e.target.files[0];
                                                                if (file) {
                                                                    const reader = new FileReader();
                                                                    reader.onloadend = () => {
                                                                        updateRoom(room.id, 'image', reader.result);
                                                                    };
                                                                    reader.readAsDataURL(file);
                                                                }
                                                            }}
                                                        />
                                                    </label>
                                                )}
                                            </div>

                                            {/* Room Details Form Fields */}
                                            <div className="flex-1 flex flex-col gap-3">
                                                <div className="grid grid-cols-3 gap-3">
                                                    <div>
                                                        <label className="block text-xs text-base-content mb-1">Room Type</label>
                                                        <input
                                                            type="text"
                                                            placeholder="e.g. Deluxe Suite"
                                                            value={room.type}
                                                            onChange={e => updateRoom(room.id, 'type', e.target.value)}
                                                            className="input input-bordered input-sm w-full bg-base-100"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs text-base-content mb-1">Price per night (₹)</label>
                                                        <input
                                                            type="text"
                                                            placeholder="e.g. 5000"
                                                            value={room.price}
                                                            onChange={e => updateRoom(room.id, 'price', e.target.value)}
                                                            className="input input-bordered input-sm w-full bg-base-100"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs text-base-content mb-1">Capacity (persons)</label>
                                                        <input
                                                            type="text"
                                                            placeholder="e.g. 2"
                                                            value={room.capacity}
                                                            onChange={e => updateRoom(room.id, 'capacity', e.target.value)}
                                                            className="input input-bordered input-sm w-full bg-base-100"
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-xs text-base-content mb-1">Description</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Brief description of the room"
                                                        value={room.description}
                                                        onChange={e => updateRoom(room.id, 'description', e.target.value)}
                                                        className="input input-bordered input-sm w-full bg-base-100"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {/* ── RESTAURANT: Opening Hours + Menu Highlights ────────────────── */}
                {category === 'restaurant' && (
                    <>
                        {/* Opening Hours */}
                        <div className="bg-base-100 rounded-box p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-5">
                                <h2 className="text-xl font-bold text-[#1e293b]">Opening hours</h2>
                                <button 
                                    type="button" 
                                    onClick={addOpeningHourGroup} 
                                    className="bg-[#236b72] hover:bg-[#1b5257] text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
                                >
                                    + Add Day Group
                                </button>
                            </div>
                            <div className="flex flex-col gap-4">
                                {openingHours.map((group) => (
                                    <div key={group.id} className="border border-[#e6f2f2] bg-[#f9fbfb]/30 rounded-2xl p-5 relative">
                                        {/* Remove Day Group Button */}
                                        {openingHours.length > 1 && (
                                            <button 
                                                type="button"
                                                onClick={() => removeOpeningHourGroup(group.id)}
                                                className="absolute top-4 right-4 text-neutral/60 hover:text-error transition-colors"
                                                title="Remove Day Group"
                                            >
                                                <LuX size={18} />
                                            </button>
                                        )}

                                        <div className="flex flex-col md:flex-row md:items-center gap-6 mb-4">
                                            <div className="w-full md:w-72">
                                                <label className="block text-sm font-semibold text-[#236b72] mb-1.5">Days</label>
                                                <input 
                                                    type="text" 
                                                    placeholder="Monday - Friday" 
                                                    value={group.days}
                                                    onChange={e => updateOpeningHourDays(group.id, e.target.value)}
                                                    className="input input-bordered input-md w-full border-[#236b72]/30 text-[#236b72] focus:border-[#236b72] bg-base-100"
                                                />
                                            </div>
                                            <div className="flex items-end h-full">
                                                <button 
                                                    type="button"
                                                    onClick={() => addSlotToGroup(group.id)}
                                                    className="text-[#236b72] hover:text-[#1b5257] text-sm font-semibold flex items-center gap-1 mt-6 md:mt-0 transition-colors"
                                                >
                                                    <LuPlus size={16} /> Add Slot
                                                </button>
                                            </div>
                                        </div>

                                        {/* Slots Grid */}
                                        <div className="flex flex-col gap-4">
                                            {group.slots.map((slot, slotIndex) => (
                                                <div key={slotIndex} className="flex flex-wrap items-end gap-5">
                                                    <div>
                                                        <label className="block text-xs font-semibold text-[#236b72] mb-1">Opening Time</label>
                                                        <div className="relative flex items-center">
                                                            <LuClock size={16} className="absolute left-3 text-[#236b72]/60" />
                                                            <input 
                                                                type="text" 
                                                                placeholder="12 : 00" 
                                                                value={slot.open}
                                                                onChange={e => updateSlotInGroup(group.id, slotIndex, 'open', e.target.value)}
                                                                className="input input-bordered input-sm pl-9 w-36 border-[#236b72]/30 text-[#236b72] focus:border-[#236b72] bg-base-100"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-semibold text-[#236b72] mb-1">Closing Time</label>
                                                        <div className="relative flex items-center">
                                                            <LuClock size={16} className="absolute left-3 text-[#236b72]/60" />
                                                            <input 
                                                                type="text" 
                                                                placeholder="22 : 00" 
                                                                value={slot.close}
                                                                onChange={e => updateSlotInGroup(group.id, slotIndex, 'close', e.target.value)}
                                                                className="input input-bordered input-sm pl-9 w-36 border-[#236b72]/30 text-[#236b72] focus:border-[#236b72] bg-base-100"
                                                            />
                                                        </div>
                                                    </div>
                                                    
                                                    {/* Remove Slot */}
                                                    {group.slots.length > 1 && (
                                                        <button 
                                                            type="button"
                                                            onClick={() => removeSlotFromGroup(group.id, slotIndex)}
                                                            className="text-neutral/60 hover:text-error p-1.5 transition-colors mb-0.5"
                                                            title="Remove Slot"
                                                        >
                                                            <LuX size={16} />
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Menu Highlights */}
                        <div className="bg-base-100 rounded-box p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-5">
                                <h2 className="text-xl font-bold text-[#1e293b]">Menu Highlights</h2>
                                <button 
                                    type="button" 
                                    onClick={addMenuCategory} 
                                    className="bg-[#236b72] hover:bg-[#1b5257] text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
                                >
                                    Add category
                                </button>
                            </div>
                            <div className="flex flex-col gap-4">
                                {menuCategories.map((category) => (
                                    <div key={category.id} className="border border-[#e6f2f2] bg-[#f9fbfb]/30 rounded-2xl p-5 relative">
                                        
                                        {/* Category Header */}
                                        <div className="flex items-center justify-between mb-4 border-b border-[#e6f2f2] pb-3">
                                            <div className="flex items-center gap-2">
                                                <input 
                                                    type="text" 
                                                    value={category.name} 
                                                    onChange={e => updateCategoryName(category.id, e.target.value)}
                                                    placeholder="Category name"
                                                    className="text-lg font-bold text-[#236b72] bg-transparent border-none outline-none focus:ring-0 w-64 placeholder-[#236b72]/40 font-sans"
                                                />
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="text-xs font-semibold text-[#236b72]">{category.items.length} items</span>
                                                <button 
                                                    type="button"
                                                    onClick={() => toggleCategoryOpen(category.id)}
                                                    className="text-[#236b72] hover:text-[#1b5257] transition-colors"
                                                >
                                                    {category.isOpen ? <LuChevronUp size={20} /> : <LuChevronDown size={20} />}
                                                </button>
                                                {menuCategories.length > 1 && (
                                                    <button 
                                                        type="button"
                                                        onClick={() => removeMenuCategory(category.id)}
                                                        className="text-neutral/60 hover:text-error transition-colors"
                                                        title="Remove Category"
                                                    >
                                                        <LuTrash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Category Content (Collapsible) */}
                                        {category.isOpen && (
                                            <div className="flex flex-col gap-4">
                                                {category.items.map((item) => (
                                                    <div key={item.id} className="flex items-center gap-4">
                                                        <input 
                                                            type="text" 
                                                            placeholder="Dish name" 
                                                            value={item.name}
                                                            onChange={e => updateDishInfo(category.id, item.id, 'name', e.target.value)}
                                                            className="input input-bordered input-md flex-1 border-base-300 text-[#236b72] focus:border-[#236b72] bg-base-100"
                                                        />
                                                        
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-md font-semibold text-[#236b72]">$</span>
                                                            <input 
                                                                type="text" 
                                                                placeholder="0" 
                                                                value={item.price}
                                                                onChange={e => updateDishInfo(category.id, item.id, 'price', e.target.value)}
                                                                className="input input-bordered input-md w-24 text-center border-base-300 text-[#236b72] focus:border-[#236b72] bg-base-100"
                                                            />
                                                        </div>

                                                        <button 
                                                            type="button"
                                                            onClick={() => removeDishFromCategory(category.id, item.id)}
                                                            className="text-red-500 hover:text-red-700 transition-colors p-1.5"
                                                            title="Delete dish"
                                                        >
                                                            <LuTrash2 size={18} />
                                                        </button>
                                                    </div>
                                                ))}

                                                {/* Add Dish Button */}
                                                <button 
                                                    type="button"
                                                    onClick={() => addDishToCategory(category.id)}
                                                    className="w-full py-3 bg-[#eef6f6] hover:bg-[#e2f0f0] border border-dashed border-[#236b72]/30 text-[#236b72] text-sm font-semibold rounded-xl flex items-center justify-center gap-1 transition-all"
                                                >
                                                    + Add new dish
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {/* ── ACTIVITY: Daily Itinerary (Time + Title + Description + What's Included) */}
                {category === 'activity' && (
                    <div className="bg-base-100 rounded-box p-5 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-semibold text-base-content">Daily Itinerary</h2>
                            <button onClick={addDay} className="btn btn-primary btn-sm px-4">Add new Slot</button>
                        </div>
                        <div className="flex flex-col gap-3">
                            {itineraryDays.map(day => (
                                <div key={day.id} className="border border-base-300 rounded-box p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <p className="font-medium text-sm text-base-content">Day {day.id}</p>
                                        {itineraryDays.length > 1 && (
                                            <button onClick={() => removeDay(day.id)} className="text-neutral hover:text-error">
                                                <LuX size={14} />
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 mb-3">
                                        <div>
                                            <label className="block text-xs text-base-content mb-1">Time</label>
                                            <input
                                                type="time"
                                                value={day.time || ''}
                                                onChange={e => updateDay(day.id, 'time', e.target.value)}
                                                className="input input-bordered input-sm w-full bg-base-100"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-base-content mb-1">Title</label>
                                            <input
                                                type="text"
                                                placeholder="Enter activity title"
                                                value={day.title}
                                                onChange={e => updateDay(day.id, 'title', e.target.value)}
                                                className="input input-bordered input-sm w-full bg-base-100"
                                            />
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <label className="block text-xs text-base-content mb-1">Description</label>
                                        <input
                                            type="text"
                                            placeholder="Enter description"
                                            value={day.description}
                                            onChange={e => updateDay(day.id, 'description', e.target.value)}
                                            className="input input-bordered input-sm w-full bg-base-100"
                                        />
                                    </div>

                                    {/* What's Included */}
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <label className="block text-xs text-base-content">What's Included</label>
                                            <button
                                                onClick={() => addActivityInclusion(day.id)}
                                                className="btn btn-ghost btn-xs btn-square border border-base-300"
                                            >
                                                <LuPlus size={12} />
                                            </button>
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            {(day.whatsIncluded || []).map((inc, idx) => (
                                                <div key={idx} className="flex items-center gap-2 border border-base-300 rounded-field px-3 py-1.5">
                                                    <span className="w-2 h-2 rounded-full bg-success flex-shrink-0" />
                                                    <input
                                                        type="text"
                                                        value={inc}
                                                        onChange={e => updateActivityInclusion(day.id, idx, e.target.value)}
                                                        placeholder="e.g. Equipment provided"
                                                        className="text-sm flex-1 outline-none bg-transparent"
                                                    />
                                                    <button onClick={() => removeActivityInclusion(day.id, idx)} className="text-neutral hover:text-error">
                                                        <LuX size={12} />
                                                    </button>
                                                </div>
                                            ))}
                                            {(!day.whatsIncluded || day.whatsIncluded.length === 0) && (
                                                <p className="text-xs text-base-content/40 italic">Click + to add included items</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Gallery */}
                <div className="bg-base-100 rounded-box p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-base-content">Gallery</h2>
                        <label className="btn btn-primary btn-sm px-4 cursor-pointer">
                            Add images
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={e => {
                                    const files = Array.from(e.target.files)
                                    if (files.length > 0) {
                                        setGallery(prev => [...prev, ...files])
                                        const newPreviews = files.map(file => URL.createObjectURL(file))
                                        setGalleryPreviews(prev => [...prev, ...newPreviews])
                                    }
                                }}
                            />
                        </label>
                    </div>
                    {galleryPreviews.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                            {galleryPreviews.map((preview, idx) => (
                                <div key={idx} className="relative border border-base-300 rounded-lg overflow-hidden h-24 bg-base-200 group">
                                    <img src={preview} alt={`Gallery preview ${idx}`} className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setGallery(prev => prev.filter((_, i) => i !== idx))
                                            setGalleryPreviews(prev => prev.filter((_, i) => i !== idx))
                                        }}
                                        className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 hover:bg-error transition-colors"
                                    >
                                        <LuX size={12} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 pb-4">
                    <button 
                        onClick={handleSubmit} 
                        disabled={submitLoading}
                        className="btn btn-primary btn-sm px-6"
                    >
                        {submitLoading ? 'Saving...' : 'Save listing'}
                    </button>
                    <button 
                        type="button"
                        onClick={() => {
                            if (editId) {
                                navigate('/admin/b2b')
                            } else {
                                setCategory('')
                                setSelectedPartner(null)
                                setCountry('')
                                setCity('')
                                setRating('')
                                setPrice('')
                                setOfferPrice('')
                                setDuration('')
                                setOverview('')
                                setListingImage(null)
                                setListingImagePreview('')
                                setGallery([])
                                setGalleryPreviews([])
                            }
                        }}
                        className="btn btn-outline btn-sm px-6"
                    >
                        Cancel
                    </button>
                </div>
            </div>

            {/* Select Amenities Modal */}
            {isAmenitiesModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-fade-in">
                    <div className="bg-base-100 rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-base-300">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-base-200">
                            <div>
                                <h3 className="text-lg font-bold text-base-content">Select Amenities</h3>
                                <p className="text-xs text-neutral">Toggle standard amenities or add your own.</p>
                            </div>
                            <button 
                                type="button" 
                                onClick={() => setIsAmenitiesModalOpen(false)}
                                className="btn btn-ghost btn-sm btn-circle"
                            >
                                <LuX size={20} />
                            </button>
                        </div>

                        {/* Standard Predefined Checklist */}
                        <div className="grid grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                            {Object.keys(AMENITY_MAP).map((label) => {
                                const Icon = AMENITY_MAP[label];
                                const isSelected = amenities.includes(label);
                                return (
                                    <label 
                                        key={label}
                                        className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all select-none ${
                                            isSelected 
                                                ? 'border-[#236b72] bg-[#236b72]/5 text-[#236b72]' 
                                                : 'border-base-300 hover:bg-base-200 text-base-content/75'
                                        }`}
                                    >
                                        <input 
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={() => {
                                                if (isSelected) {
                                                    setAmenities(prev => prev.filter(a => a !== label));
                                                } else {
                                                    setAmenities(prev => [...prev, label]);
                                                }
                                            }}
                                            className="checkbox checkbox-sm [--chkbg:#236b72] [--chkfg:white]"
                                        />
                                        <Icon size={16} className={isSelected ? 'text-[#236b72]' : 'text-base-content/50'} />
                                        <span className="text-xs font-semibold">{label}</span>
                                    </label>
                                );
                            })}
                        </div>

                        {/* Custom Amenity input inside the modal */}
                        <div className="mt-4 pt-4 border-t border-base-200">
                            <label className="block text-xs font-semibold text-base-content mb-1.5">Add Custom Amenity</label>
                            <div className="flex gap-2">
                                <input 
                                    type="text" 
                                    placeholder="e.g. Free Airport Shuttle" 
                                    value={customAmenity}
                                    onChange={e => setCustomAmenity(e.target.value)}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            if (customAmenity.trim() && !amenities.includes(customAmenity.trim())) {
                                                setAmenities(prev => [...prev, customAmenity.trim()]);
                                                setCustomAmenity('');
                                            }
                                        }
                                    }}
                                    className="input input-bordered input-sm flex-1 bg-base-100"
                                />
                                <button 
                                    type="button"
                                    onClick={() => {
                                        if (customAmenity.trim() && !amenities.includes(customAmenity.trim())) {
                                            setAmenities(prev => [...prev, customAmenity.trim()]);
                                            setCustomAmenity('');
                                        }
                                    }}
                                    className="btn bg-[#236b72] hover:bg-[#1b5257] text-white btn-sm px-4 rounded-lg"
                                >
                                    Add
                                </button>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 mt-6 pt-3 border-t border-base-200">
                            <button 
                                type="button" 
                                onClick={() => setIsAmenitiesModalOpen(false)}
                                className="btn bg-[#236b72] hover:bg-[#1b5257] text-white btn-sm px-6 rounded-lg"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ListingForm
