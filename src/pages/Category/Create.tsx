import React, { useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import Input from "../../components/form/input/InputField";
import TextArea from "../../components/form/input/TextArea";
import Label from "../../components/form/Label";
import Switch from "../../components/form/switch/Switch";
import { storeCategory } from "../../api/category";
import Alert from "../../components/ui/alert/Alert";
import { useNavigate } from "react-router";

export default function CategoryCreate() {
    const navigate = useNavigate();
    const [alert, setAlert] = useState<{
        type: "success" | "error" | "warning" | "info";
        title: string;
        message: string;
    } | null>(null);
    const [form, setForm] = useState({
        name: "",
        slug: "",
        displayOrder: 0,
        description: "",
        isActive: true,
    });
    
    const generateSlug = (text: string) =>
        text
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, "")
            .replace(/\s+/g, "-");

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;

        setForm((prev) => {
            if (name === "name") {
                return {
                    ...prev,
                    name: value,
                    slug: generateSlug(value),
                };
            }

            if (name === "displayOrder") {
                return {
                    ...prev,
                    displayOrder: Number(value),
                };
            }

            return {
                ...prev,
                [name]: value,
            };
        });
    };

    const handleSubmit = async(e: React.FormEvent) => {
        e.preventDefault();

        try {
            const res = await storeCategory(form);
            
            if (res.status) {     
                navigate("/category/index", {
                    state: { message: "Category created successfully!" },
                });
            }
            setForm({
                name: "",
                slug: "",
                displayOrder: 0,
                description: "",
                isActive: true,
            });
        } catch (error: any) {
            setAlert({
                type: "error",
                title: "Error",
                message: error?.response?.data?.message || "Something went wrong!",
            });
        }
    }

    return (
        <>
            <div>
                <PageMeta
                    title="Category | Create Category"
                    description="Create Category"
                />
                <PageBreadcrumb pageTitle="Create Category" />
                {alert && (
                    <div className="px-6 pt-6">
                        <Alert
                        variant={alert.type}
                        title={alert.title}
                        message={alert.message}
                        showLink={false}
                        />
                    </div>
                )}
                <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-2 gap-6 xl:grid-cols-2">
                            <div className="space-y-6 px-6 py-5">
                                <div>
                                    <Label htmlFor="categoryName">Category Name</Label>
                                    <Input type="text" id="categoryName" name="name" value={form.name} onChange={handleChange} placeholder="Enter Category Name"/>
                                </div>
                                <div>
                                    <Label htmlFor="slug">Slug</Label>
                                    <Input type="text" id="slug" name="slug" value={form.slug} onChange={handleChange}/>
                                </div>
                            </div>
                            <div className="space-y-6 px-6 py-5">
                                <div>
                                    <Label htmlFor="display_order">Display Order</Label>
                                    <Input type="number" id="display_order" name="displayOrder" min="0" max="100" value={form.displayOrder} onChange={handleChange}/>
                                </div>
                                <div>
                                    <Label htmlFor="IsActive">Active/InActive</Label>
                                    <Switch
                                        label={form.isActive ? "Active" : "Inactive"}
                                        defaultChecked={form.isActive}
                                        onChange={(checked) =>
                                            setForm((prev) => ({ ...prev, isActive: checked }))
                                        }
                                        color="gray"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="space-y-6 px-6 py-5">
                            <Label htmlFor="description">Description</Label>
                            <TextArea 
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows={4}
                            />
                        </div>
                        <div className="space-y-6 px-6 py-5">
                            <button className="flex items-center justify-center w-20 px-4 py-3 text-sm font-medium text-white transition rounded-lg bg-brand-500 shadow-theme-xs hover:bg-brand-600">
                                Submit
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}