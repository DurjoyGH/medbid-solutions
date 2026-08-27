import { useState, useEffect } from "react";
import { AdminPageHeader, AdminCard, AdminBtn, AdminField,
  AdminInput, AdminTextarea, SectionTitle, AdminLoading } from "@/components/admin/AdminShared";
import { FiSave, FiUpload, FiTrash2, FiPlus, FiVideo, FiImage } from "react-icons/fi";
import { toast } from "sonner";

export default function HomepageAdminPage() {
  const [activeTab, setActiveTab] = useState("announcement");

  const [announcementState, setAnnouncementState] = useState({ text: "" });
  const [heroState, setHeroState] = useState({ videoUrl: "", posterImage: "" });
  const [rtwState, setRtwState] = useState({ heading: "", ctaLabel: "", ctaLink: "", textColor: "#4A1D11", panels: [] });
  const [collectionsState, setCollectionsState] = useState([]);
  const [archiveState, setArchiveState] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dbCollections, setDbCollections] = useState([]);

  useEffect(() => {
    fetch("/api/admin/homepage", { cache: "no-store" })
      .then(res => res.json())
      .then(data => {
        if (data) {
          if (data.announcement) setAnnouncementState(data.announcement);
          if (data.hero) setHeroState(data.hero);
          if (data.readyToWear) setRtwState(data.readyToWear);
          if (data.collections) setCollectionsState(data.collections);
          if (data.archives) setArchiveState(data.archives);
        }
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));

    fetch("/api/admin/collections")
      .then(res => res.json())
      .then(setDbCollections)
      .catch(console.error);
  }, []);

  const tabs = ["announcement", "hero", "ready-to-wear", "collections", "archive"];

  const handleSave = async (section) => {
    const toastId = toast.loading(`Saving ${section} section...`);
    try {
      const payload = {
        announcement: announcementState,
        hero: heroState,
        readyToWear: rtwState,
        collections: collectionsState,
        archives: archiveState
      };
      const res = await fetch("/api/admin/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Failed to save homepage config");
      toast.success(`${section} section updated successfully.`, { id: toastId });
    } catch (err) {
      toast.error(err.message, { id: toastId });
    }
  };

  const handleFileUpload = async (e, callback) => {
    if(e.target.files && e.target.files[0]){
      const file = e.target.files[0];
      const fd = new FormData();
      fd.append("images", file);
      const toastId = toast.loading("Uploading image...");
      try {
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (res.ok && data.urls && data.urls.length > 0) {
          callback(data.urls[0]);
          toast.success("Image uploaded successfully.", { id: toastId });
        } else {
          throw new Error(data.error || "Upload failed");
        }
      } catch (err) {
        toast.error(err.message, { id: toastId });
      }
    }
  };

  if (isLoading) return <AdminLoading />;

  return (
    
        <div className="mx-auto max-w-5xl space-y-6">
          <AdminPageHeader 
            title="Homepage Editor" 
            subtitle="Manage homepage sections and content" 
          />

          <div className="flex gap-0 border-b border-[#4A1D11]/15 overflow-x-auto">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`px-5 py-3 text-[11px] uppercase tracking-[0.18em] transition whitespace-nowrap ${
                  activeTab === t
                    ? "border-b-2 border-[#4A1D11] text-[#4A1D11] font-bold bg-[#4A1D11]/5"
                    : "text-[#4A1D11]/50 hover:text-[#4A1D11] hover:bg-[#4A1D11]/2"
                }`}
              >
                {t.replace(/-/g, " ")}
              </button>
            ))}
          </div>

          {/* Announcement Tab */}
          {activeTab === "announcement" && (
            <AdminCard className="space-y-6">
              <SectionTitle>Announcement Bar</SectionTitle>
              <div className="space-y-4">
                <AdminField label="Announcement Text">
                  <AdminInput 
                    value={announcementState.text} 
                    onChange={(e) => setAnnouncementState({ text: e.target.value })} 
                    placeholder="e.g. Summer Sale | Up To 30% Off"
                  />
                </AdminField>
              </div>
              <div className="flex justify-end pt-4 border-t border-[#4A1D11]/15">
                <AdminBtn onClick={() => handleSave("Announcement")}><FiSave size={14} /> Save Announcement</AdminBtn>
              </div>
            </AdminCard>
          )}

          {/* Hero Tab */}
          {activeTab === "hero" && (
            <AdminCard className="space-y-6">
              <SectionTitle>Hero Video Section</SectionTitle>
              
              <div className="flex flex-col gap-6">
                <div className="space-y-4">
                  <AdminField label="Video URL (.mp4)">
                    <AdminInput 
                      value={heroState.videoUrl} 
                      onChange={(e) => setHeroState({...heroState, videoUrl: e.target.value})} 
                    />
                  </AdminField>
                </div>

                <div className="space-y-2">
                  <AdminField label="Video Fallback Poster Image">
                    <div className="relative aspect-video bg-[#ECE5DB] border border-[#4A1D11]/15 group mt-2 overflow-hidden flex items-center justify-center">
                      {heroState.posterImage ? (
                        <>
                          <img src={heroState.posterImage} alt="Poster" className="w-full h-full object-contain" />
                          <div className="absolute inset-0 bg-[#4A1D11]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <label className="cursor-pointer bg-white text-[#4A1D11] px-4 py-2 text-[10px] uppercase tracking-wider font-bold shadow-sm">
                              Change Poster
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (url) => setHeroState({...heroState, posterImage: url}))} />
                            </label>
                          </div>
                        </>
                      ) : (
                        <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer text-[#4A1D11]/50 hover:text-[#4A1D11] transition">
                          <FiImage size={24} className="mb-2" />
                          <span className="text-[10px] uppercase tracking-wide">Upload Poster</span>
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (url) => setHeroState({...heroState, posterImage: url}))} />
                        </label>
                      )}
                    </div>
                  </AdminField>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-[#4A1D11]/15">
                <AdminBtn onClick={() => handleSave("Hero")}><FiSave size={14} /> Save Hero Section</AdminBtn>
              </div>
            </AdminCard>
          )}

          {/* Ready-to-Wear Tab */}
          {activeTab === "ready-to-wear" && (
            <AdminCard className="space-y-6">
              <SectionTitle>Ready-to-Wear Section</SectionTitle>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <AdminField label="Section Heading">
                  <AdminInput 
                    value={rtwState.heading} 
                    onChange={(e) => setRtwState({...rtwState, heading: e.target.value})} 
                  />
                </AdminField>
                <AdminField label="CTA Label">
                  <AdminInput 
                    value={rtwState.ctaLabel} 
                    onChange={(e) => setRtwState({...rtwState, ctaLabel: e.target.value})} 
                  />
                </AdminField>
                <AdminField label="CTA Link">
                  <AdminInput 
                    value={rtwState.ctaLink} 
                    onChange={(e) => setRtwState({...rtwState, ctaLink: e.target.value})} 
                  />
                </AdminField>
                <AdminField label="Text Color">
                  <div className="flex items-center gap-2">
                    <input 
                      type="color" 
                      value={rtwState.textColor || "#4A1D11"} 
                      onChange={(e) => setRtwState({...rtwState, textColor: e.target.value})} 
                      className="w-10 h-10 p-0 border-0 cursor-pointer"
                    />
                    <AdminInput 
                      value={rtwState.textColor || "#4A1D11"} 
                      onChange={(e) => setRtwState({...rtwState, textColor: e.target.value})} 
                    />
                  </div>
                </AdminField>
              </div>

              <div className="mt-8">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A1D11] mb-4">Background Panels</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {rtwState.panels.map((panel, idx) => (
                    <div key={panel._id || panel.id || idx} className="border border-[#4A1D11]/15 p-4 bg-white">
                      <div className="relative aspect-[3/4] bg-[#ECE5DB] mb-4 group overflow-hidden">
                        {panel.image ? (
                          <>
                            <img src={panel.image} alt="Panel" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-[#4A1D11]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <label className="cursor-pointer bg-white text-[#4A1D11] px-4 py-2 text-[10px] uppercase tracking-wider font-bold shadow-sm">
                                Change Image
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (url) => {
                                  const newPanels = [...rtwState.panels];
                                  newPanels[idx].image = url;
                                  setRtwState({...rtwState, panels: newPanels});
                                })} />
                              </label>
                            </div>
                          </>
                        ) : null}
                      </div>
                      <AdminField label={`Panel ${idx + 1} Alt Text`}>
                        <AdminInput 
                          value={panel.alt} 
                          onChange={(e) => {
                            const newPanels = [...rtwState.panels];
                            newPanels[idx].alt = e.target.value;
                            setRtwState({...rtwState, panels: newPanels});
                          }} 
                        />
                      </AdminField>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-[#4A1D11]/15">
                <AdminBtn onClick={() => handleSave("Ready-to-Wear")}><FiSave size={14} /> Save Ready-to-Wear</AdminBtn>
              </div>
            </AdminCard>
          )}

          {/* Collections Tab */}
          {activeTab === "collections" && (
            <AdminCard className="space-y-6">
              <div className="flex items-center justify-between">
                <SectionTitle>Collections Carousel</SectionTitle>
                <AdminBtn variant="ghost" onClick={() => setCollectionsState([...collectionsState, { id: Date.now().toString(), title: "New Collection", image: "", href: "/shop" }])}>
                  <FiPlus size={14} /> Add Collection
                </AdminBtn>
              </div>
              
              <div className="space-y-4">
                {collectionsState.map((collection, idx) => (
                  <div key={collection._id || collection.id || idx} className="flex gap-6 border border-[#4A1D11]/15 p-4 bg-white items-start">
                    <div className="relative w-32 aspect-[3/4] bg-[#ECE5DB] shrink-0 group overflow-hidden">
                      {collection.image ? (
                        <>
                          <img src={collection.image} alt="Collection" className="w-full h-full object-cover object-top" />
                          <div className="absolute inset-0 bg-[#4A1D11]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <label className="cursor-pointer bg-white text-[#4A1D11] p-2 text-[10px] uppercase tracking-wider font-bold rounded-full shadow-sm">
                              <FiUpload size={14} />
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (url) => {
                                const newCols = [...collectionsState];
                                newCols[idx].image = url;
                                setCollectionsState(newCols);
                              })} />
                            </label>
                          </div>
                        </>
                      ) : (
                        <label className="w-full h-full flex items-center justify-center cursor-pointer text-[#4A1D11]/50 hover:text-[#4A1D11] transition">
                          <FiUpload size={20} />
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (url) => {
                            const newCols = [...collectionsState];
                            newCols[idx].image = url;
                            setCollectionsState(newCols);
                          })} />
                        </label>
                      )}
                    </div>

                    <div className="flex-1 space-y-4">
                      <AdminField label="Collection">
                        <select
                          value={collection.title}
                          onChange={(e) => {
                            const selectedCol = dbCollections.find(c => c.name === e.target.value);
                            if (selectedCol) {
                              const newCols = [...collectionsState];
                              newCols[idx].title = selectedCol.name;
                              newCols[idx].href = `/shop?collection=${selectedCol.slug}`;
                              setCollectionsState(newCols);
                            }
                          }}
                          className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none"
                        >
                          <option value="" disabled>Select collection</option>
                          {dbCollections.map(c => <option key={c._id} value={c.name}>{c.name} ({c.status})</option>)}
                        </select>
                      </AdminField>
                      <AdminField label="Auto-generated Link">
                        <div className="bg-[#ECE5DB]/30 border border-[#4A1D11]/10 px-3 py-2 text-[13px] text-[#4A1D11]/60 font-mono">
                          {collection.href || "/shop/"}
                        </div>
                      </AdminField>
                      <div className="flex justify-end pt-2">
                        <button 
                          onClick={() => setCollectionsState(collectionsState.filter((_, i) => i !== idx))}
                          className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-red-600 hover:text-red-700 font-bold"
                        >
                          <FiTrash2 size={12} /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-4 border-t border-[#4A1D11]/15">
                <AdminBtn onClick={() => handleSave("Collections")}><FiSave size={14} /> Save Collections</AdminBtn>
              </div>
            </AdminCard>
          )}

          {/* Archive Tab */}
          {activeTab === "archive" && (
            <AdminCard className="space-y-6">
              <div className="flex items-center justify-between">
                <SectionTitle>Homepage Archive Grid</SectionTitle>
                <AdminBtn variant="ghost" onClick={() => setArchiveState([...archiveState, { id: Date.now().toString(), label: "New Archive", season: "Archive", image: "", href: "/archive" }])}>
                  <FiPlus size={14} /> Add Archive Link
                </AdminBtn>
              </div>
              
              <div className="space-y-4">
                {archiveState.map((archive, idx) => (
                  <div key={archive._id || archive.id || idx} className="flex gap-6 border border-[#4A1D11]/15 p-4 bg-white items-start">
                    <div className="relative w-32 aspect-[3/4] bg-[#ECE5DB] shrink-0 group overflow-hidden">
                      {archive.image ? (
                        <>
                          <img src={archive.image} alt="Archive" className="w-full h-full object-cover object-top" />
                          <div className="absolute inset-0 bg-[#4A1D11]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <label className="cursor-pointer bg-white text-[#4A1D11] p-2 text-[10px] uppercase tracking-wider font-bold rounded-full shadow-sm">
                              <FiUpload size={14} />
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (url) => {
                                const newArcs = [...archiveState];
                                newArcs[idx].image = url;
                                setArchiveState(newArcs);
                              })} />
                            </label>
                          </div>
                        </>
                      ) : (
                        <label className="w-full h-full flex items-center justify-center cursor-pointer text-[#4A1D11]/50 hover:text-[#4A1D11] transition">
                          <FiUpload size={20} />
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (url) => {
                            const newArcs = [...archiveState];
                            newArcs[idx].image = url;
                            setArchiveState(newArcs);
                          })} />
                        </label>
                      )}
                    </div>

                    <div className="flex-1 space-y-4">
                      <AdminField label="Archive Collection">
                        <select
                          value={archive.label}
                          onChange={(e) => {
                            const selectedCol = dbCollections.find(c => c.name === e.target.value);
                            if (selectedCol) {
                              const newArcs = [...archiveState];
                              newArcs[idx].label = selectedCol.name;
                              newArcs[idx].season = selectedCol.season || "Archive";
                              newArcs[idx].href = `/archive/${selectedCol.slug}`;
                              setArchiveState(newArcs);
                            }
                          }}
                          className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] focus:outline-none"
                        >
                          <option value="" disabled>Select archive</option>
                          {dbCollections.map(a => <option key={a._id} value={a.name}>{a.name} ({a.status})</option>)}
                        </select>
                      </AdminField>
                      <AdminField label="Auto-generated Link">
                        <div className="bg-[#ECE5DB]/30 border border-[#4A1D11]/10 px-3 py-2 text-[13px] text-[#4A1D11]/60 font-mono">
                          {archive.href || "/archive/"}
                        </div>
                      </AdminField>
                      <div className="flex justify-end pt-2">
                        <button 
                          onClick={() => setArchiveState(archiveState.filter((_, i) => i !== idx))}
                          className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-red-600 hover:text-red-700 font-bold"
                        >
                          <FiTrash2 size={12} /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-4 border-t border-[#4A1D11]/15">
                <AdminBtn onClick={() => handleSave("Archive")}><FiSave size={14} /> Save Archive Links</AdminBtn>
              </div>
            </AdminCard>
          )}

        </div>
      
  );
}


import AdminLayout from "@/components/admin/AdminLayout";
import RequireAdmin from "@/components/admin/RequireAdmin";

HomepageAdminPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
