
import React, { useState, useEffect, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    Alert,
    ActivityIndicator,
    TouchableOpacity,
    Platform,
    Animated
} from "react-native";

import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import haversine from "haversine-distance";
import * as Linking from "expo-linking";

const Mapa = () => {

    const [userLocation, setUserLocation] = useState(null);
    const [places, setPlaces] = useState([]);
    const [loading, setLoading] = useState(false);

    const [selectedType, setSelectedType] = useState("pharmacy");
    const [selectedPlace, setSelectedPlace] = useState(null);

    const [mapType, setMapType] = useState("standard");

    const slideAnim = useRef(new Animated.Value(150)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        initMap();
    }, []);

    useEffect(() => {
        if (userLocation) {
            loadPlaces(userLocation.latitude, userLocation.longitude);
        }
    }, [selectedType]);

    useEffect(() => {
        if (selectedPlace) {

            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: true
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 250,
                    useNativeDriver: true
                })
            ]).start();

        }
    }, [selectedPlace]);

    const initMap = async () => {

        let { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== "granted") {
            Alert.alert("Permissão necessária");
            return;
        }

        const location = await Location.getCurrentPositionAsync({});

        const region = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02
        };

        setUserLocation(region);
        loadPlaces(region.latitude, region.longitude);
    };

    const loadPlaces = async (lat, lon) => {

        setLoading(true);

        try {

            const radius = 5000;

            let query = "";

            if (selectedType === "pharmacy") {

                query = `
                [out:json][timeout:25];
                (
                  node["amenity"="pharmacy"](around:${radius},${lat},${lon});
                  way["amenity"="pharmacy"](around:${radius},${lat},${lon});
                );
                out center 50;
                `;

            } else {

                query = `
                [out:json][timeout:25];
                (
                  node["amenity"="hospital"](around:${radius},${lat},${lon});
                  way["amenity"="hospital"](around:${radius},${lat},${lon});
                  node["amenity"="clinic"](around:${radius},${lat},${lon});
                  way["amenity"="clinic"](around:${radius},${lat},${lon});
                  node["amenity"="doctors"](around:${radius},${lat},${lon});
                  way["amenity"="doctors"](around:${radius},${lat},${lon});
                );
                out center 50;
                `;
            }

            const response = await fetch(
                "https://overpass-api.de/api/interpreter",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    },
                    body: `data=${encodeURIComponent(query)}`
                }
            );

            const data = await response.json();

            const formatted = data.elements.map(item => {

                const latitude = item.lat || item.center?.lat;
                const longitude = item.lon || item.center?.lon;

                if (!latitude || !longitude) return null;

                const distanceMeters = haversine(
                    { lat, lon },
                    { lat: latitude, lon: longitude }
                );

                return {
                    id: item.id,
                    name: item.tags?.name || "Local de Saúde",
                    latitude,
                    longitude,
                    distance: (distanceMeters / 1000).toFixed(2)
                };

            }).filter(Boolean);

            formatted.sort((a, b) => a.distance - b.distance);

            setPlaces(formatted);

        } catch (error) {
            console.log(error);
        }

        setLoading(false);
    };

    const openNavigation = async (lat, lon, name) => {

        const url = Platform.select({
            ios: `http://maps.apple.com/?q=${name}&ll=${lat},${lon}`,
            android: `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`
        });

        await Linking.openURL(url);
    };

    const closeCard = () => {

        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: 150,
                duration: 200,
                useNativeDriver: true
            }),
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true
            })
        ]).start(() => setSelectedPlace(null));

    };

    if (!userLocation) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" />
                <Text>Obtendo localização...</Text>
            </View>
        );
    }

    return (
        <View style={{ flex: 1 }}>

            <View style={styles.topBar}>

                <TouchableOpacity
                    style={[styles.filterButton, selectedType === "pharmacy" && styles.active]}
                    onPress={() => setSelectedType("pharmacy")}
                >
                    <Text>💊</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.filterButton, selectedType === "hospital" && styles.active]}
                    onPress={() => setSelectedType("hospital")}
                >
                    <Text>🏥</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.filterButton}
                    onPress={() =>
                        setMapType(mapType === "standard" ? "satellite" : "standard")
                    }
                >
                    <Text>🛰️</Text>
                </TouchableOpacity>

            </View>

            <MapView
                style={{ flex: 1 }}
                initialRegion={userLocation}
                showsUserLocation
                mapType={mapType}
            >

                <Marker coordinate={userLocation} title="Você está aqui" />

                {places.map(place => (
                    <Marker
                        key={place.id}
                        coordinate={{
                            latitude: place.latitude,
                            longitude: place.longitude
                        }}
                        onPress={() => setSelectedPlace(place)}
                    >
                        <Text style={{ fontSize: 18 }}>
                            {selectedType === "pharmacy" ? "💊" : "🏥"}
                        </Text>
                    </Marker>
                ))}

            </MapView>

            {loading && (
                <View style={styles.loading}>
                    <ActivityIndicator size="small" />
                </View>
            )}

            {selectedPlace && (
                <Animated.View
                    style={[
                        styles.card,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >

                    <Text style={styles.title}>
                        {selectedPlace.name}
                    </Text>

                    <Text style={styles.distance}>
                        📍 {selectedPlace.distance} km de você
                    </Text>

                    <TouchableOpacity
                        style={styles.route}
                        onPress={() =>
                            openNavigation(
                                selectedPlace.latitude,
                                selectedPlace.longitude,
                                selectedPlace.name
                            )
                        }
                    >
                        <Text style={{ color: "black", fontWeight: "bold" }}>
                            Gerar Rota
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={closeCard}>
                        <Text style={{ textAlign: "center", marginTop: 10 }}>
                            Fechar
                        </Text>
                    </TouchableOpacity>

                </Animated.View>
            )}

        </View>
    );
};

const styles = StyleSheet.create({

    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },

    topBar: {
        position: "absolute",
        top: 50,
        alignSelf: "center",
        flexDirection: "row",
        backgroundColor: "white",
        borderRadius: 30,
        padding: 8,
        zIndex: 999
    },

    filterButton: {
        padding: 10,
        borderRadius: 20,
        backgroundColor: "#eee",
        marginHorizontal: 4
    },

    active: {
        backgroundColor: "#89EBF6"
    },

    loading: {
        position: "absolute",
        top: 110,
        alignSelf: "center",
        backgroundColor: "white",
        padding: 8,
        borderRadius: 20
    },

    card: {
        position: "absolute",
        bottom: 20,
        left: 20,
        right: 20,
        backgroundColor: "#FFF6EE",
        padding: 18,
        borderRadius: 20,
        elevation: 10
    },

    title: {
        fontWeight: "bold",
        fontSize: 17
    },

    distance: {
        marginTop: 6,
        color: "gray"
    },

    route: {
        marginTop: 14,
        backgroundColor: "#89EBF6",
        padding: 12,
        borderRadius: 12,
        alignItems: "center"
    }

});


import React, { useState, useEffect, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    Alert,
    ActivityIndicator,
    TouchableOpacity,
    Platform,
    Animated
} from "react-native";

import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import haversine from "haversine-distance";
import * as Linking from "expo-linking";

const Mapa = () => {

    const [userLocation, setUserLocation] = useState(null);
    const [places, setPlaces] = useState([]);
    const [loading, setLoading] = useState(false);

    const [selectedType, setSelectedType] = useState("pharmacy");
    const [selectedPlace, setSelectedPlace] = useState(null);

    const [mapType, setMapType] = useState("standard");

    const slideAnim = useRef(new Animated.Value(150)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        initMap();
    }, []);

    useEffect(() => {
        if (userLocation) {
            loadPlaces(userLocation.latitude, userLocation.longitude);
        }
    }, [selectedType]);

    useEffect(() => {
        if (selectedPlace) {

            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: true
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 250,
                    useNativeDriver: true
                })
            ]).start();

        }
    }, [selectedPlace]);

    const initMap = async () => {

        let { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== "granted") {
            Alert.alert("Permissão necessária");
            return;
        }

        const location = await Location.getCurrentPositionAsync({});

        const region = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02
        };

        setUserLocation(region);
        loadPlaces(region.latitude, region.longitude);
    };

    const loadPlaces = async (lat, lon) => {

        setLoading(true);

        try {

            const radius = 5000;

            let query = "";

            if (selectedType === "pharmacy") {

                query = `
                [out:json][timeout:25];
                (
                  node["amenity"="pharmacy"](around:${radius},${lat},${lon});
                  way["amenity"="pharmacy"](around:${radius},${lat},${lon});
                );
                out center 50;
                `;

            } else {

                query = `
                [out:json][timeout:25];
                (
                  node["amenity"="hospital"](around:${radius},${lat},${lon});
                  way["amenity"="hospital"](around:${radius},${lat},${lon});
                  node["amenity"="clinic"](around:${radius},${lat},${lon});
                  way["amenity"="clinic"](around:${radius},${lat},${lon});
                  node["amenity"="doctors"](around:${radius},${lat},${lon});
                  way["amenity"="doctors"](around:${radius},${lat},${lon});
                );
                out center 50;
                `;
            }

            const response = await fetch(
                "https://overpass-api.de/api/interpreter",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    },
                    body: `data=${encodeURIComponent(query)}`
                }
            );

            const data = await response.json();

            const formatted = data.elements.map(item => {

                const latitude = item.lat || item.center?.lat;
                const longitude = item.lon || item.center?.lon;

                if (!latitude || !longitude) return null;

                const distanceMeters = haversine(
                    { lat, lon },
                    { lat: latitude, lon: longitude }
                );

                return {
                    id: item.id,
                    name: item.tags?.name || "Local de Saúde",
                    latitude,
                    longitude,
                    distance: (distanceMeters / 1000).toFixed(2)
                };

            }).filter(Boolean);

            formatted.sort((a, b) => a.distance - b.distance);

            setPlaces(formatted);

        } catch (error) {
            console.log(error);
        }

        setLoading(false);
    };

    const openNavigation = async (lat, lon, name) => {

        const url = Platform.select({
            ios: `http://maps.apple.com/?q=${name}&ll=${lat},${lon}`,
            android: `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`
        });

        await Linking.openURL(url);
    };

    const closeCard = () => {

        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: 150,
                duration: 200,
                useNativeDriver: true
            }),
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true
            })
        ]).start(() => setSelectedPlace(null));

    };

    if (!userLocation) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" />
                <Text>Obtendo localização...</Text>
            </View>
        );
    }

    return (
        <View style={{ flex: 1 }}>

            <View style={styles.topBar}>

                <TouchableOpacity
                    style={[styles.filterButton, selectedType === "pharmacy" && styles.active]}
                    onPress={() => setSelectedType("pharmacy")}
                >
                    <Text>💊</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.filterButton, selectedType === "hospital" && styles.active]}
                    onPress={() => setSelectedType("hospital")}
                >
                    <Text>🏥</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.filterButton}
                    onPress={() =>
                        setMapType(mapType === "standard" ? "satellite" : "standard")
                    }
                >
                    <Text>🛰️</Text>
                </TouchableOpacity>

            </View>

            <MapView
                style={{ flex: 1 }}
                initialRegion={userLocation}
                showsUserLocation
                mapType={mapType}
            >

                <Marker coordinate={userLocation} title="Você está aqui" />

                {places.map(place => (
                    <Marker
                        key={place.id}
                        coordinate={{
                            latitude: place.latitude,
                            longitude: place.longitude
                        }}
                        onPress={() => setSelectedPlace(place)}
                    >
                        <Text style={{ fontSize: 18 }}>
                            {selectedType === "pharmacy" ? "💊" : "🏥"}
                        </Text>
                    </Marker>
                ))}

            </MapView>

            {loading && (
                <View style={styles.loading}>
                    <ActivityIndicator size="small" />
                </View>
            )}

            {selectedPlace && (
                <Animated.View
                    style={[
                        styles.card,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >

                    <Text style={styles.title}>
                        {selectedPlace.name}
                    </Text>

                    <Text style={styles.distance}>
                        📍 {selectedPlace.distance} km de você
                    </Text>

                    <TouchableOpacity
                        style={styles.route}
                        onPress={() =>
                            openNavigation(
                                selectedPlace.latitude,
                                selectedPlace.longitude,
                                selectedPlace.name
                            )
                        }
                    >
                        <Text style={{ color: "black", fontWeight: "bold" }}>
                            Gerar Rota
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={closeCard}>
                        <Text style={{ textAlign: "center", marginTop: 10 }}>
                            Fechar
                        </Text>
                    </TouchableOpacity>

                </Animated.View>
            )}

        </View>
    );
};

const styles = StyleSheet.create({

    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },

    topBar: {
        position: "absolute",
        top: 50,
        alignSelf: "center",
        flexDirection: "row",
        backgroundColor: "white",
        borderRadius: 30,
        padding: 8,
        zIndex: 999
    },

    filterButton: {
        padding: 10,
        borderRadius: 20,
        backgroundColor: "#eee",
        marginHorizontal: 4
    },

    active: {
        backgroundColor: "#89EBF6"
    },

    loading: {
        position: "absolute",
        top: 110,
        alignSelf: "center",
        backgroundColor: "white",
        padding: 8,
        borderRadius: 20
    },

    card: {
        position: "absolute",
        bottom: 20,
        left: 20,
        right: 20,
        backgroundColor: "#FFF6EE",
        padding: 18,
        borderRadius: 20,
        elevation: 10
    },

    title: {
        fontWeight: "bold",
        fontSize: 17
    },

    distance: {
        marginTop: 6,
        color: "gray"
    },

    route: {
        marginTop: 14,
        backgroundColor: "#89EBF6",
        padding: 12,
        borderRadius: 12,
        alignItems: "center"
    }

});


export default Mapa;
