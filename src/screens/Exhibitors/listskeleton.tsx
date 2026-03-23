import { ScrollView, View, Animated, StyleSheet, DimensionValue } from "react-native";
import React, { useEffect, useRef } from "react";

function ExhibitorListSkeleton() {
    const opacity = useRef(new Animated.Value(0.3));

    interface SkeletonBoxProps {
        width: DimensionValue | number;
        height: DimensionValue | number;
        style?: object;
    }
    useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity.current, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity.current, {
                    toValue: 0.3,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ])
        );
        animation.start();
        return () => animation.stop();
    }, []);

    const SkeletonBox = ({ width, height, style = {} }: SkeletonBoxProps) => (
        <Animated.View
            style={[
                {
                    width,
                    height,
                    backgroundColor: '#E1E9EE',
                    opacity: opacity.current,
                    borderRadius: 5,
                },
                style,
            ]}
        />
    );

    return (
        <View style={styles.container}>
            <SkeletonBox width="100%" height={200} style={styles.marginBottom} />

            <View style={{ paddingHorizontal: 15 }}>
                {Array(8).fill(0).map((_, i) => (
                    <View key={i} style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 }}>
                        <View style={{ flex: 1, width: "50%", padding: 5 }}>
                            <SkeletonBox width="100%" height={120} style={styles.marginBottom} />

                             <SkeletonBox width="100%" height={30} style={styles.marginBottom} />
                        </View>
                        <View style={{ flex: 1, width: "50%", padding: 5 }}>
                            <SkeletonBox width="100%" height={120} style={styles.marginBottom} />

                             <SkeletonBox width="100%" height={30} style={styles.marginBottom} />
                        </View>
                    </View>
                ))}
            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
    },
    content: {
        padding: 15,
    },
    marginBottom: {
        marginBottom: 20,
    },
    marginRight: {
        marginRight: 10,
    },
    row: {
        flexDirection: 'row',
    },
});

export default ExhibitorListSkeleton;