import { ScrollView, View, Animated, StyleSheet, DimensionValue } from "react-native";
import React, { useEffect, useRef } from "react";

function ExhibitorDetailSkeleton() {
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
            <View style={{ paddingHorizontal: 15, marginTop: 100 }}>

                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
                    <SkeletonBox height={120} width={120} style={styles.round} />
                </View>

                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", }}>
                    <SkeletonBox width={250} height={30} style={styles.marginBottom} />

                </View>

                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", }}>
                    <SkeletonBox width="100%" height={70} style={styles.marginBottom} />
                </View>
            </View>

            {Array(2).fill(0).map((_, i) => (
                <View key={i} style={{ paddingHorizontal: 15 }}>
                    <SkeletonBox width={100} height={30} style={styles.marginBottom} />
                    <SkeletonBox width="100%" height={250} style={styles.marginBottom} />
                </View>
            ))}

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
    round: {
        borderRadius: "50%",
    }
});

export default ExhibitorDetailSkeleton;