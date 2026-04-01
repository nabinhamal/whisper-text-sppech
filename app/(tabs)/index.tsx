import { ScrollView, Text } from "react-native";

export default function HomeScreen() {
  const initalizeModel = async (model: string = "base") => {
    try {
      //init whiser model passing th emodel id
      return model;
    } catch (error) {
      console.log(error);
      return null;
    }
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="flex-1 bg-blue-500"
    >
      <Text>Home</Text>
    </ScrollView>
  );
}
