import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

type UserAvatarProps = {
  image: string;
  name: string;
  size?: "default" | "sm" | "lg";
};

/** Round user avatar; falls back to the name's initial on the brand forest. */
const UserAvatar = ({ image, name, size = "default" }: UserAvatarProps) => {
  return (
    <Avatar size={size}>
      <AvatarImage src={image} alt={name} />
      <AvatarFallback className="bg-primary font-semibold text-primary-foreground group-data-[size=lg]/avatar:text-base">
        {name.charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
};

export default UserAvatar;
