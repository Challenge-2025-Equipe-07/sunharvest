import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import {
  Modal,
  Pressable,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";

type TooltipProps = {
  title: string;
  content: string;
  iconColor?: string;
};

export function Tooltip({ title, content, iconColor }: TooltipProps) {
  const [visible, setVisible] = useState(false);

  return (
    <View>
      <Pressable onPress={() => setVisible(true)} hitSlop={8}>
        <MaterialIcons
          name="info-outline"
          size={18}
          color={iconColor ?? "rgba(255,255,255,0.7)"}
        />
      </Pressable>

      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setVisible(false)}>
          <View className="flex-1 items-center justify-center bg-black/40 px-8">
            <TouchableWithoutFeedback>
              <View className="bg-surface rounded-2xl p-5 gap-y-3 shadow-xl max-w-[320px]">
                <View className="flex-row items-center gap-x-2">
                  <MaterialIcons name="info" size={20} color="#2d6a4f" />
                  <Text className="text-heading-md text-on-surface font-sans-medium">
                    {title}
                  </Text>
                </View>
                <Text className="text-body-md text-on-surface-variant font-sans leading-relaxed">
                  {content}
                </Text>
                <Pressable
                  onPress={() => setVisible(false)}
                  className="self-end mt-1"
                >
                  <Text className="text-primary text-body-md font-sans-medium">
                    Entendi
                  </Text>
                </Pressable>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}
