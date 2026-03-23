import { ScrollView, View, Animated, StyleSheet, DimensionValue } from "react-native";
import React, { useEffect, useRef } from "react";

function DashboardSkeleton() {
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
                    <View style={styles.row}>
                        <SkeletonBox width={120} height={120} style={[styles.marginRight, styles.marginBottom]} />
                        <SkeletonBox width={250} height={120} style={[styles.marginRight, styles.marginBottom]} />
                    </View>
                </View>

                {/* <ScrollView style={styles.marginBottom} horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.row}>
                        {Array(8).fill(0).map((_, i) => (
                            <SkeletonBox key={i} width={170} height={400} style={styles.marginRight} />
                        ))}
                    </View>
                </ScrollView> */}

                {/* <SkeletonBox width="100%" height={80} style={styles.marginBottom} /> */}

                {/* <ScrollView style={styles.marginBottom} horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.row}>
                        {Array(8).fill(0).map((_, i) => (
                            <SkeletonBox key={i} width={120} height={100} style={styles.marginRight} />
                        ))}
                    </View>
                </ScrollView> */}

                <SkeletonBox width="100%" height={200} style={styles.marginBottom} />

                <SkeletonBox width="100%" height={200} style={styles.marginBottom} />
                
                <SkeletonBox width="100%" height={200} style={styles.marginBottom} />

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

export default DashboardSkeleton;