import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import TopBar from '../components/TopBar';
import { apiUrl, authHeaders } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';
import 'leaflet/dist/leaflet.css';
import {
    impactStatSpec,
    sectionSpec,
    heatmapLegendSpec,
    speedBarColors,
    zoneBarFill,
    corridorTrafficSpec,
    pageIcons,
    inferZoneFromDestination,
} from '../config/navigationInsightsPage';

const TrafficHeatmapLayer = () => {
    const map = useMap();
    const layerRef = useRef(null);

    useEffect(() => {
        const points = [];
        const baseLat = 19.076;
        const baseLng = 72.8777;

        for (let i = 0; i < 120; i++) {
            const lat = baseLat + (Math.random() - 0.5) * 0.15;
            const lng = baseLng + (Math.random() - 0.5) * 0.1;
            const intensityRanges = [0.4, 0.6, 0.8, 1.0];
            const intensity = intensityRanges[Math.floor(Math.random() * intensityRanges.length)];
            points.push([lat, lng, intensity]);
        }

        layerRef.current = L.heatLayer(points, {
            radius: 20,
            blur: 15,
            maxZoom: 14,
            max: 1.0,
            gradient: {
                0.4: '#10B981',
                0.6: '#FBBF24',
                0.8: '#F97316',
                1.0: '#EF4444',
            },
        }).addTo(map);

        return () => {
            if (layerRef.current) {
                map.removeLayer(layerRef.current);
            }
        };
    }, [map]);

    return null;
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-bg-elevated border border-border-base p-4 rounded-2xl shadow-modern-hover ring-1 ring-black/5 z-[999] relative min-w-[200px]">
                {label && <p className="text-text-primary text-sm font-bold mb-3 tracking-tight">{label}</p>}
                <div className="flex flex-col gap-2.5">
                    {payload.map((entry, index) => {
                        const color = entry.color && entry.color !== '#fff' ? entry.color : (entry.payload?.fill || '#3b82f6');
                        return (
                        <div key={index} className="flex items-center justify-between gap-6">
                            <div className="flex items-center gap-2.5">
                                <div className="w-3 h-3 rounded-md shadow-sm ring-1 ring-black/10" style={{ backgroundColor: color }} />
                                <span className="text-text-secondary text-[11px] font-black w-max uppercase tracking-widest">{entry.name}</span>
                            </div>
                            <span className="text-text-primary font-black text-sm tabular-nums">{entry.value}</span>
                        </div>
                    )})}
                </div>
            </div>
        );
    }
    return null;
};

const PanelTitle = ({ title, subtitle, Icon }) => (
    <div className="mb-6 flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900/5 text-slate-700 ring-1 ring-slate-900/10">
            <Icon className="h-5 w-5" weight="duotone" aria-hidden />
        </span>
        <div>
            <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
            {subtitle ? <p className="text-sm text-text-secondary">{subtitle}</p> : null}
        </div>
    </div>
);

const NavigationInsights = () => {
    const { token } = useAuth();
    const { theme } = useTheme();
    const [missions, setMissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const { loading: LoadingIcon, emptyChart: EmptyChartIcon, routeArrow: RouteArrowIcon, trend: TrendUpIcon } = pageIcons;

    const fetchMissions = useCallback(async () => {
        try {
            const response = await fetch(apiUrl('/api/missions'), {
                headers: authHeaders(token),
            });
            if (response.ok) {
                const data = await response.json();
                setMissions(data);
            }
        } catch (error) {
            console.error('Error fetching missions', error);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchMissions();
    }, [fetchMissions]);

    const analytics = useMemo(() => {
        const totalMissions = missions.length;
        const signalsOptimized = missions.reduce((sum, m) => sum + (m.signalsCleared || 0), 0);
        const timeSavedTotal = missions.reduce((sum, m) => sum + (m.timeSaved || 0), 0);
        const timeSavedStr = `${Math.floor(timeSavedTotal / 60)}h ${timeSavedTotal % 60}m`;
        const corridorsGenerated = totalMissions > 0 ? Math.floor(totalMissions * 0.8) : 0;

        const hospitalMap = {};
        missions.forEach((m) => {
            if (m.destination) {
                hospitalMap[m.destination] = (hospitalMap[m.destination] || 0) + 1;
            }
        });
        const topHospitals = Object.keys(hospitalMap)
            .map((name) => ({ name, visits: hospitalMap[name] }))
            .sort((a, b) => b.visits - a.visits)
            .slice(0, 5);

        const zoneStatsMap = {};
        missions.forEach((m) => {
            const zone = inferZoneFromDestination(m.destination);
            if (!zoneStatsMap[zone]) {
                zoneStatsMap[zone] = { zone, totalSpeed: 0, count: 0, distance: 0, time: 0 };
            }
            const speed = m.timeTaken > 0 ? (m.distance || 0) / (m.timeTaken / 60) : 0;
            zoneStatsMap[zone].totalSpeed += speed;
            zoneStatsMap[zone].count += 1;
            zoneStatsMap[zone].distance += m.distance || 0;
            zoneStatsMap[zone].time += m.timeTaken || 0;
        });

        const validZones = Object.values(zoneStatsMap).filter((z) => z.count > 0 && z.zone !== 'Unknown');

        const speedData = validZones
            .map((z) => ({
                zone: z.zone,
                speed: Math.round(z.totalSpeed / z.count) || 0,
            }))
            .sort((a, b) => b.speed - a.speed)
            .slice(0, 5);

        const missionsByZoneData = validZones
            .map((z) => ({
                zone: z.zone,
                count: z.count,
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        const corridorMap = {};
        missions.forEach((m) => {
            if (!m.source || !m.destination) return;
            const key = `${m.source}|${m.destination}`;
            if (!corridorMap[key]) {
                corridorMap[key] = {
                    from: m.source,
                    to: m.destination,
                    count: 0,
                    totalTime: 0,
                };
            }
            corridorMap[key].count += 1;
            corridorMap[key].totalTime += m.timeTaken || 0;
        });

        const topCorridors = Object.values(corridorMap)
            .map((c, i) => ({
                id: i,
                from: c.from,
                to: c.to,
                visits: c.count,
                avgTime: `${Math.round(c.totalTime / c.count)} min`,
                traffic: c.count > 10 ? 'Severe' : c.count > 5 ? 'High' : 'Medium',
            }))
            .sort((a, b) => b.visits - a.visits)
            .slice(0, 4);

        const worstCorridor =
            topCorridors.find((c) => c.traffic === 'Severe' || c.traffic === 'High') || topCorridors[0];

        return {
            totalMissions,
            signalsOptimized,
            timeSavedStr,
            corridorsGenerated,
            topHospitals,
            speedData,
            missionsByZoneData,
            topCorridors,
            worstCorridor,
        };
    }, [missions]);

    const {
        totalMissions,
        signalsOptimized,
        timeSavedStr,
        corridorsGenerated,
        topHospitals,
        speedData,
        missionsByZoneData,
        topCorridors,
        worstCorridor,
    } = analytics;

    const HospitalRowIcon = sectionSpec.hospitals.Icon;

    const summary = {
        totalMissions,
        signalsOptimized,
        timeSavedStr,
        corridorsGenerated,
    };

    if (loading) {
        return (
            <>
                <div className="relative z-[9999]">
                    <TopBar />
                </div>
                <div className="flex min-h-[min(70dvh,560px)] flex-1 items-center justify-center">
                    <LoadingIcon className="h-14 w-14 motion-safe:animate-spin text-slate-700" weight="bold" aria-hidden />
                    <span className="sr-only">Loading navigation insights</span>
                </div>
            </>
        );
    }

    return (
        <>
            <div className="relative z-[9999] mb-2">
                <TopBar />
            </div>

            <div className="flex flex-1 flex-col gap-8">
                <header className="border-b border-border-base pb-6">
                    <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Navigation insights</h1>
                    <p className="mt-1 max-w-3xl text-base leading-relaxed text-text-secondary">
                        Emergency-route analytics and traffic patterns derived from mission history.
                    </p>
                </header>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {impactStatSpec.map(({ id, label, sublabel, Icon, iconWrap, valueKey, format }) => (
                        <div
                            key={id}
                            className="group flex items-center gap-4 rounded-2xl border border-border-base bg-bg-secondary p-5 shadow-sm ring-1 ring-slate-900/4 transition duration-200 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:shadow-md"
                        >
                            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconWrap}`}>
                                <Icon className="h-6 w-6" weight="duotone" aria-hidden />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">{label}</p>
                                <p
                                    className={`mt-0.5 font-semibold tracking-tight text-text-primary ${format === 'text' ? 'text-2xl' : 'text-2xl tabular-nums'}`}
                                >
                                    {summary[valueKey]}
                                </p>
                                <p className="mt-0.5 text-xs text-text-secondary">{sublabel}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <section className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4">
                        <PanelTitle
                            title={sectionSpec.hospitals.title}
                            Icon={sectionSpec.hospitals.Icon}
                        />
                        <div className="flex flex-1 flex-col space-y-3">
                            {topHospitals.map((hospital, idx) => (
                                <div
                                    key={hospital.name}
                                    className="flex items-center justify-between gap-3 rounded-2xl border border-border-base bg-bg-elevated/80 p-4 transition duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-sm"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-500/15 text-sm font-semibold tabular-nums text-sky-800 ring-1 ring-sky-500/20">
                                            {idx + 1}
                                        </span>
                                        <div className="flex min-w-0 items-center gap-2">
                                            <HospitalRowIcon className="h-5 w-5 shrink-0 text-text-muted" weight="duotone" aria-hidden />
                                            <span className="truncate font-semibold text-text-primary">{hospital.name}</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end shrink-0">
                                        <span className="text-xl font-semibold tabular-nums text-text-primary">{hospital.visits}</span>
                                        <span className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">Visits</span>
                                    </div>
                                </div>
                            ))}
                            {topHospitals.length === 0 ? (
                                <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border-base py-10 text-center">
                                    <EmptyChartIcon className="h-10 w-10 text-text-muted" weight="duotone" aria-hidden />
                                    <p className="text-sm font-medium text-text-secondary">No mission data yet</p>
                                </div>
                            ) : null}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4">
                        <PanelTitle
                            title={sectionSpec.speed.title}
                            subtitle={sectionSpec.speed.subtitle}
                            Icon={sectionSpec.speed.Icon}
                        />
                        <div
                            className="h-[320px] w-full mt-4"
                            role="img"
                            aria-label="Horizontal bar chart of average speed by zone"
                        >
                            {speedData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={320}>
                                    <BarChart data={speedData} layout="vertical" margin={{ top: 10, right: 30, left:0, bottom: 40 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal stroke="var(--text-muted)" strokeOpacity={0.2} vertical={false} />
                                        <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 13, fontWeight: 500 }} dy={8} />
                                        <YAxis
                                            dataKey="zone"
                                            type="category"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: 'var(--text-primary)', fontSize: 12, fontWeight: 600 }}
                                            width={160}
                                            dx={-10}
                                        />
                                        <Tooltip cursor={{ fill: 'var(--text-muted)', opacity: 0.1 }} content={<CustomTooltip />} />
                                        <Bar dataKey="speed" radius={[0, 6, 6, 0]} barSize={24} name="Avg speed (km/h)">
                                            {speedData.map((entry, index) => (
                                                <Cell
                                                    key={`sp-${index}`}
                                                    fill={
                                                        entry.speed > 30
                                                            ? speedBarColors.fast
                                                            : entry.speed > 20
                                                              ? speedBarColors.mid
                                                              : speedBarColors.slow
                                                    }
                                                />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-2 text-center">
                                    <EmptyChartIcon className="h-10 w-10 text-text-muted" weight="duotone" aria-hidden />
                                    <p className="text-sm font-medium text-text-secondary">Insufficient data for speed breakdown</p>
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4">
                        <PanelTitle title={sectionSpec.missionsByZone.title} Icon={sectionSpec.missionsByZone.Icon} />
                        <div
                            className="h-[320px] w-full mt-4"
                            role="img"
                            aria-label="Vertical bar chart of emergency missions count by zone"
                        >
                            {missionsByZoneData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={320}>
                                    <BarChart data={missionsByZoneData} margin={{ top: 10, right: 10, left: 4, bottom: 40 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="var(--text-muted)" strokeOpacity={0.2} vertical={false} />
                                        <XAxis
                                            dataKey="zone"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: 'var(--text-muted)', fontSize: 12, fontWeight: 600 }}
                                            interval={0}
                                            angle={-25}
                                            textAnchor="end"
                                            height={70}
                                            dy={10}
                                        />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 13, fontWeight: 500 }} dx={-4} />
                                        <Tooltip cursor={{ fill: 'var(--text-muted)', opacity: 0.1 }} content={<CustomTooltip />} />
                                        <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={32} name="Total Missions">
                                            {missionsByZoneData.map((entry, index) => (
                                                <Cell key={`mz-${index}`} fill="#3b82f6" />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex h-full flex-col items-center justify-center gap-2">
                                    <EmptyChartIcon className="h-10 w-10 text-text-muted" weight="duotone" aria-hidden />
                                    <p className="text-sm font-medium text-text-secondary">Insufficient zone data</p>
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4">
                        <PanelTitle title={sectionSpec.corridors.title} Icon={sectionSpec.corridors.Icon} />
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {topCorridors.map((corridor) => {
                                const trafficCfg = corridorTrafficSpec[corridor.traffic] || corridorTrafficSpec.Medium;
                                const TrafficIcon = trafficCfg.Icon;
                                return (
                                    <div
                                        key={corridor.id}
                                        className="group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-border-base bg-bg-elevated/80 p-5 transition duration-200 motion-safe:hover:shadow-md"
                                    >
                                        <div
                                            className="absolute bottom-0 left-0 top-0 w-1 bg-sky-500 opacity-0 transition-opacity motion-safe:group-hover:opacity-100"
                                            aria-hidden
                                        />
                                        <div>
                                            <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                                                Route
                                            </p>
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className="max-w-[40%] truncate text-sm font-semibold text-text-primary"
                                                    title={corridor.from}
                                                >
                                                    {corridor.from}
                                                </span>
                                                <RouteArrowIcon className="h-4 w-4 shrink-0 text-sky-600" weight="bold" aria-hidden />
                                                <span
                                                    className="max-w-[40%] truncate text-sm font-semibold text-text-primary"
                                                    title={corridor.to}
                                                >
                                                    {corridor.to}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="flex flex-col justify-center rounded-xl border border-border-base bg-bg-secondary p-3">
                                                <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                                                    Avg time
                                                </span>
                                                <span className="text-sm font-semibold tabular-nums text-text-primary">{corridor.avgTime}</span>
                                            </div>
                                            <div className="flex flex-col justify-center rounded-xl border border-border-base bg-bg-secondary p-3">
                                                <span className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                                                    Load
                                                </span>
                                                <span
                                                    className={`inline-flex items-center gap-1 text-sm font-semibold ${trafficCfg.textClass}`}
                                                >
                                                    <TrafficIcon className="h-4 w-4 shrink-0" weight="duotone" aria-hidden />
                                                    {corridor.traffic}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            {topCorridors.length === 0 ? (
                                <div className="col-span-full flex flex-col items-center justify-center gap-2 py-8 text-center">
                                    <EmptyChartIcon className="h-10 w-10 text-text-muted" weight="duotone" aria-hidden />
                                    <p className="text-sm font-medium text-text-secondary">No corridor pairs in mission data</p>
                                </div>
                            ) : null}
                        </div>
                    </section>

                    <section className="relative overflow-hidden rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4 lg:col-span-2">
                        <PanelTitle title={sectionSpec.map.title} Icon={sectionSpec.map.Icon} />
                        <div className="relative z-0 h-64 w-full overflow-hidden rounded-2xl border border-border-base shadow-inner sm:h-80">
                            <MapContainer
                                center={[19.076, 72.8777]}
                                zoom={11}
                                style={{ height: '100%', width: '100%' }}
                                zoomControl={false}
                                dragging={false}
                                scrollWheelZoom={false}
                                aria-label="Simulated Mumbai traffic heatmap"
                            >
                                <TileLayer url={theme === 'dark' ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"} />
                                <TrafficHeatmapLayer />
                            </MapContainer>
                            <div
                                className="absolute bottom-4 right-4 z-[1000] flex items-center gap-3 rounded-xl border border-border-base bg-bg-secondary/95 px-3 py-2 text-xs font-semibold text-text-secondary shadow-md backdrop-blur-sm"
                                role="list"
                                aria-label="Heatmap intensity legend"
                            >
                                {heatmapLegendSpec.map((item) => (
                                    <span key={item.label} className="flex items-center gap-1.5" role="listitem">
                                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.swatch}`} aria-hidden />
                                        {item.label}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </section>

                    <section className="relative overflow-hidden rounded-2xl border border-border-base bg-bg-secondary p-6 shadow-sm ring-1 ring-slate-900/4 lg:col-span-2">
                        <PanelTitle title={sectionSpec.ai.title} Icon={sectionSpec.ai.Icon} />
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <div className="flex flex-col justify-center rounded-2xl border border-border-base bg-bg-elevated/80 p-5">
                                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                                    Peak congestion
                                </p>
                                <p className="text-base font-semibold leading-snug text-text-primary">
                                    {worstCorridor ? `${worstCorridor.from} → ${worstCorridor.to}` : 'No congestion pattern detected'}
                                </p>
                            </div>
                            <div className="flex flex-col justify-center rounded-2xl border border-border-base bg-bg-elevated/80 p-5">
                                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                                    Suggested alternate
                                </p>
                                <p className="flex items-center gap-2 text-base font-semibold text-text-primary">
                                    {worstCorridor ? 'Via Eastern Express Highway' : 'Standard routes'}
                                    <TrendUpIcon className="h-5 w-5 shrink-0 text-emerald-600" weight="duotone" aria-hidden />
                                </p>
                            </div>
                            <div className="flex flex-col justify-center rounded-2xl border border-emerald-200/90 bg-emerald-50/90 p-5 ring-1 ring-emerald-500/10">
                                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                                    Estimated time saved
                                </p>
                                <p className="text-2xl font-semibold tabular-nums text-emerald-700">
                                    4.5 <span className="text-sm font-medium text-emerald-600/90">min</span>
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
};

export default NavigationInsights;
